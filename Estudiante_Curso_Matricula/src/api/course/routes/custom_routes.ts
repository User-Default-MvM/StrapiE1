console.log(': Cargandorutas personalizadas')

export default [
    {
        method: 'POST',
        path: '/api/courses/new-Curse',
        handler: 'api::course.course.newCurse',
        config:{
            auth: false
        },
    },
    {
        method: 'POST',
        path: '/api/courses/cantidadEstudinate',
        handler: 'api::course.course.cantidad',
        config:{
            auth: false
        },
    },
]
