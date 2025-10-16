import { factories } from "@strapi/strapi";

export default factories.createCoreController('api::estudent.estudent', ({ strapi }) => ({
    async newEstudent(ctx) {
        try {
            // Obtenemos la información del cuerpo de la solicitud
            const { Name, LatsName, DateBirth, Email, Phone } = ctx.request.body;

            // Verificamos que ninguno de los campos esté vacío
            if (!Name || !LatsName || !DateBirth || !Email || !Phone) {
                return ctx.badRequest('Todos los datos son requeridos para registrar a un nuevo estudiante');
            }

            // Verificar si el correo ya está registrado
            const existingEmail = await strapi.entityService.findMany('api::estudent.estudent', {
                filters: { Email }
            });

            if (existingEmail.length > 0) {
                return ctx.badRequest('El correo ya está registrado');
            }

            // Verificar si el phone ya está registrado
            const existingPhone = await strapi.entityService.findMany('api::estudent.estudent', {
                filters: { Phone }
            });
            if (existingPhone.length > 0) {
                return ctx.badRequest('El telefono ya está registrado');
            }

            // Convertimos la fecha de nacimiento a un objeto Date
            const birthDate = new Date(DateBirth);
            const today = new Date();

            // Calculamos la edad del usuario
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDifference = today.getMonth() - birthDate.getMonth();

            // Ajustamos la edad si el cumpleaños aún no ha pasado este año
            if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            // Verificar si el usuario tiene al menos 15 años
            if (age < 15) {
                return ctx.badRequest('Debes tener al menos 15 años para registrarte');
            }

            // Guardamos el estudiante en la base de datos de Strapi
            const newStudent = await strapi.entityService.create('api::estudent.estudent', {
                data: {
                    Name,
                    LatsName,
                    DateBirth,
                    Email,
                    Phone
                }
            });

            // Devolvemos la respuesta con el estudiante creado
            return ctx.send({ message: 'Estudiante registrado exitosamente', student: newStudent }, 201);

        } catch (error) {
            ctx.throw(500, 'Error al registrar el estudiante');
        }
    }
}));
