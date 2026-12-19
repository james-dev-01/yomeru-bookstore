import { UsersService } from './users.service';
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";

@Injectable()
export class UsersService {
   constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
   ) {}

   criar(dados: { nome: string; email: string; senha: string }) {
     return this.userModel.create(dados);
   }

   buscarPorEmaill(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase}() });

   }
}