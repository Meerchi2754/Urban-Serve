import prisma from "../config/prisma";
import bcrypt, { compare } from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerService = async (userData: any) => {
  const { name, email, password, role } = userData;
  const Existinguser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (Existinguser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newuser = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: hashedPassword,
      role,
    },
  });

  return {
    id: newuser.id,
    name: newuser.name,
    email: newuser.email,
    role: newuser.role,
  };
};

export const loginService = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("User is not Registred");
  }

  const match = await bcrypt.compare(password, user.passwordHash);

  if (!match) {
    throw new Error("Password is in correct!");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET as string,
    {
      expiresIn: "7d",
    },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      Role: user.role,
    },
  };
};

export const deleteService = async (userData: any) => {
  const { id } = userData;
  const user = await prisma.user.delete({
    where: { id: id },
  });
  return user;
};
