/**
 * course controller
 */

import { factories } from '@strapi/strapi'
import axios from 'axios';
const fechas = (ctx, StarDate, EndDate) =>{
     // Convertir fechas a objetos Date
     const startDate = new Date(StarDate);
     const endDate = new Date(EndDate);

     // Verificar si las fechas son válidas
     if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
         return ctx.badRequest('Error: Fechas inválidas');
     }

     // Validar que la fecha de inicio sea menor a la de fin
     if (startDate >= endDate) {
         return ctx.badRequest('Error: La fecha de inicio debe ser menor que la fecha de fin');
     }

     // Calcular la diferencia en meses
     const diffInMonths = (endDate.getFullYear() - startDate.getFullYear()) * 12 + (endDate.getMonth() - startDate.getMonth());

     if (diffInMonths < 1) {
         return ctx.badRequest('Error: El curso debe tener una duracion de almenos un mes');
     }

     if (diffInMonths > 24) {
         return ctx.badRequest('Error: El curso no debe durar mas de 2 años');
     }
}

export default factories.createCoreController('api::course.course',({strapi})=>({
    async newCurse(ctx) {
        const {Name, Description, EndDate, StarDate, Creditod, Amount} = ctx.request.body

        if(!Name || !Description || !EndDate || !StarDate || !Creditod || !Amount){
            return ctx.badRequest('Error: Datos faltantes');
        }
        fechas(ctx, StarDate, EndDate)

        if(Creditod <= 0){
            return ctx.badRequest('Error: Los creditos no pueden ser igual o menor a 0 ');
        }

        if(Creditod > 100){
            return ctx.badRequest('Error: Los creditos no pueden pasar de 100');
        }

        if(Amount <= 0){
            return ctx.badRequest('Error: La cantidad de alumnos no puede ser menor o igual a 0');
        }

        if(Amount > 30){
            return ctx.badRequest('Error: La cantiudad de alumnos no puede pasar de los 30');
        }

        const newCurse = await strapi.entityService.create('api::course.course',{
            data:{
                Name, 
                Description, 
                EndDate, 
                StarDate, 
                Creditod, 
                Amount
            } 
        })
        // Devolvemos la respuesta con el estudiante creado
        return ctx.send({ message: 'Estudiante registrado exitosamente', course: newCurse }, 201);

    },


    async cantidad(ctx) {
        try {
            const {documentId} = ctx.request.body

            if(!documentId){
                return ctx.badRequest('Error: el campo debe ser llenado');
            }

            const token = ctx.request.headers.authorization?.split(" ")[1];
            const cursoExistente = await axios.get('http://127.0.0.1:1337/api/courses',
                {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            )
            const cursos = cursoExistente.data.data
            console.log('Los cursos son:',cursos);

            const existe = cursos.some(curso => curso.documentId === documentId)

            if(!existe){
                return ctx.badRequest("Error: el curso no existe");
            }

            const cantidad = await axios.get(`http://127.0.0.1:1337/api/courses/${documentId}?populate=*`,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json",
                    }
                }
            )

            const matriculas = cantidad.data.data
            console.log(matriculas)
            console.log(matriculas.FK_matriculas)

            const catidad = matriculas.FK_matriculas
            console.log(catidad.length)
            ctx.status = 200; // Establece el código de estado HTTP
            return ctx.send({ message: `La cantidad de estudiantes matriculados en el curso es de: ${catidad.length}` });


        } catch (error) {
            console.error(error)
        }
    }
}));
 