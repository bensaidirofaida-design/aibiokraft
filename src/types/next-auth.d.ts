import { DefaultSession, DefaultUser } from "next-auth";
import { AdapterUser } from "next-auth/adapters";
import { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user?: DefaultSession["user"] & {
      id?: string;
      role?: Role;
    };
  }

  interface User extends DefaultUser {
    role?: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}

declare module "next-auth/adapters" {
  interface AdapterUser extends DefaultUser {
    role?: Role;
  }
}
