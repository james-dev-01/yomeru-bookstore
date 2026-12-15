import { Perfil } from './../../../../frontend/src/app/features/perfil/perfil';
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true})
export class User {
    @Prop({ required: true, trim: true})
    nome: string;

    @Prop({ required: true, unique: true, lowercase: true, trim: true})
    email: string;

    @Prop({ required: true })
    senha: string;

    @Prop({ enum: [ 'cliente', 'admin' ], default: 'cliente'})
    Perfil: string;

}

export const  UserSchema = SchemaFactory.createForClass(User);