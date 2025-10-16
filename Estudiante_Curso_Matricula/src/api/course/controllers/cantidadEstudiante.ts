import { factories } from '@strapi/strapi'
import axios from 'axios';

export default factories.createCoreController('api::course.course',({strapi})=>({
    async cantidad(ctx) {
        try {
            return ctx.badRequest('ok');
        } catch (error) {
            
        }
    }
}));