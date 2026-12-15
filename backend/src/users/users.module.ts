import { UsersModule } from './users.module';
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { UsersService } from "./users.service";
import { User, UserSchema } from './schemas/user.schema';

@Module({
    imports: [MongooseModule.forFeature([{ User.name, schema: UserSchema }])],
    providers: [ UsersService],
    exports: [UsersService],
})
export class UsersModule {}