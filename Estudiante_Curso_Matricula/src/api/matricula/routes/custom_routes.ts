console.log(': Cargando rutas personalizadas');

export default [
    {
        method: 'POST',
        path: '/api/matriculas/new-Matricula',
        handler: 'api::matricula.matricula.newMatricula',
        config: {
            auth: false
        },
    },
];
