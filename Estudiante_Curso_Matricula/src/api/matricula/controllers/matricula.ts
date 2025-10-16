/**
 * matricula controller
 */

import { factories } from '@strapi/strapi';
import axios from 'axios';

// funcion asincronica para actualizar el curso
const actualizarCurso = async (ctx, token, FK_course) => {
    try {

        // hacemos una peticion axios en donde buscaremos la informacion del curso en concreto 
        const infoCourse = await axios.get(
            `http://127.0.0.1:1337/api/courses/${FK_course}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        // guardamos y accedemos al atributo Amount
        const capacidadActual = infoCourse.data.data.Amount;
        // indicamos que la cpacidad actual de restamos 1
        const nuevaCapacidad = capacidadActual - 1;

        // hacemeos una peticion put para actualizar la candidad del curso
        const cursoActualizado = await axios.put(
            `http://127.0.0.1:1337/api/courses/${FK_course}`,
            {
                // indicamos el dato y su valor
                data: { Amount: nuevaCapacidad },
            },
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        // retornamos un mensaje de exito
        return ctx.send({
            message: "Estudiante matriculado con éxito",
            cursoActualizado: cursoActualizado.data,
        }, 200);
    } catch (error) {
        // manejo de errores
        console.error("Los errores son", error);
        return ctx.send({ error: "Ocurrió un error al actualizar el curso." }, 500);
    }
};

// funcion asincronica para crear una matricula
const subirInfo = async(ctx, FK_course, FK_estudent, token)=>{
    try {
        // Almacenamos los datos que queremos enviar en data
        const data = {
            data:{
                FK_course, 
                FK_estudent
            }
        }

        // hacaemos la solicitud posto con la variable data y el header para la autorizacion 
        const matricula = await axios.post(`http://127.0.0.1:1337/api/matriculas`, data,
            {
                headers: {
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )
        console.log("Matricula creada:", matricula.data);
    } catch (error) {
        // manejo de erroes
        console.error("Error en el proceso:", error.response?.data || error.message);
        return ctx.send({ message: "Ocurrió un error", error: error.message }, 500);
    }
}

// funcion en donde buscamos si un estudiante esta matriculado a un curso en concreto
const estudianteMatriculado = async (ctx, token, FK_course, FK_estudent) => {
    try {
        // obtenemos la informacion de todos las matriculas con su informacion enlazada 
        const infoMatricula = await axios.get('http://127.0.0.1:1337/api/matriculas?populate=*', {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        // guardamos la informacion si esta esta bacia le indicamos que sera una lista vacia
        const matriculas = infoMatricula.data.data || [];

        // Verificar si el estudiante ya está matriculado en el curso
        const matriculaExistente = matriculas.some(matricula => 
            matricula.FK_course.documentId === FK_course &&
            matricula.FK_estudent.documentId === FK_estudent
        );

         // true si ya está matriculado, false si no lo está
        return matriculaExistente;
    } catch (error) {
        // manejo de errores
        console.error("Error al verificar matrícula:", error);
        return ctx.badRequest("Error interno en estudianteMatriculado");
    }
};

// funcion donde obtenemos la capacidad del curso en concreto
const numeroCapacidad = async (ctx, token, FK_course) =>{
    try {
        const infoCourse = await axios.get(`http://127.0.0.1:1337/api/courses/${FK_course}`,
            {
                headers: {
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )
    
        const capacidad = infoCourse.data.data
        const capacidadMaxima = capacidad.Amount

        return capacidadMaxima
    } catch (error) {
        return ctx.badRequest(500, "ERROR CAPACIDDA")
    }
}

// funcion donde verificamos si el curso y el estudiante existe
const existencia = (ctx, infoCourse, infoStudent, FK_course, FK_estudent) => {
    // variable en donde almacenaremos los errores
    const errores = [];
    // variable en donde almacenaremos la informacion de los cursos
    const courses = infoCourse.data.data;
    // variable en donde almacenaremos la informacion de los estudiantes
    const students = infoStudent.data.data;

    // Verificar si el curso existe
    const cursoExiste = courses.some(course => course.documentId === FK_course);
    // si no existe agrega el error a la lista
    if (!cursoExiste) {
        errores.push("Error: El curso no existe");
    }

    // Verificar si el estudiante existe
    const estudianteExiste = students.some(student => student.documentId === FK_estudent);
    if (!estudianteExiste) {
        errores.push("Error: El estudiante no existe");
    }

    // Si hay errores, retornar una respuesta con error
    if (errores.length > 0) {
        return ctx.badRequest("Errores encontrados", { errores });
    }

    // Si todo está correcto, continuar con el flujo
    return true;
};

// funcion prinipal
export default factories.createCoreController('api::matricula.matricula', ({ strapi }) => ({
    async newMatricula(ctx) {
        try {
            // obtenemos la informacion del cuerpo de la solicitud
            const { FK_course, FK_estudent } = ctx.request.body;
            console.log(": Obtencion de los campos")

            // Validar que los campos requeridos estén presentes
            if (!FK_course || !FK_estudent) {
                return ctx.badRequest("Error: Para crear una matrícula, todos los campos son requeridos.");
            }
            
            // obtenemos el token
            const token = ctx.request.headers.authorization?.split(" ")[1];
            console.log(": Obtencion de token")

            // hacemos una peticion axios para obtener la informacion de los cursos
            const infoCourse = await axios.get('http://127.0.0.1:1337/api/courses',
                {
                    headers: {
                        "Authorization": `bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            )
            
            
            // hacemos una peticion axios para obtener la informacion de los estudiantes
            const infoStudent = await axios.get('http://127.0.0.1:1337/api/estudents',
                {
                    headers: {
                        "Authorization": `bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            )
            console.log(": Solicitudes axios completadas")



            // variable en donde almacenamos un true o un false
            const datosExinten = existencia(ctx, infoCourse, infoStudent, FK_course, FK_estudent)

            // verificamos si retorna un false
            if(!datosExinten){
                // retornamos un mendaje de error
                return ctx.badRequest(datosExinten);
            }

            // variable en donde alamacenamos el numero optenido por la funcion
            const numero = await numeroCapacidad(ctx, token, FK_course);
            // verificamos que el numero no sea igual a cero
            if( numero === 0){
                // retornamos un mendaje de error
                return ctx.badRequest("Error: la capacidad del curso es de 0, no se puede registrar a otro estudiante")
            }

            // variable en donde almacenamos un true o un false
            const matricula = await estudianteMatriculado(ctx, token, FK_course, FK_estudent);
            // verificamo la respuesta
            if (matricula) {
                // retornamos el mensaje de error
                return ctx.badRequest("Error: el estudiante ya está matriculado en el curso");
            }

            // llamamos a la funcion para registra el estudiante a un curso
            await subirInfo(ctx, FK_course, FK_estudent, token)
            // funcion que actualiza la cantidad disponible del estudiante
            await actualizarCurso(ctx, token, FK_course)
            
        } catch (error) {
            // manejo de errores
            console.error("Error en la solicitud:", error);
        }
    },
}));