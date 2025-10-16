console.log(': Cargandorutas personalizadas')

export default [
    {
        method: 'POST',
        path: '/api/estudents/new-estudent',
        handler: 'api::estudent.estudent.newEstudent',
        config:{
            auth: false
        },
    },
]
