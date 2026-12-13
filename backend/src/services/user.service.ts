import { prisma } from "../db";
import { UploadedImage } from "../middleware/upload";
import { deleteFile, uploadFile } from "../storage";

export interface Profile {
  id: number;
  email: string;
  name: string;
  university: string | null;
  group: string | null;
  avatarKey: string | null;
}

export interface ProfileUpdate {
  name: string;
  university: string | null;
  group: string | null;
}

export async function getProfile(userId: number): Promise<Profile> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    university: user.university,
    group: user.groupName,
    avatarKey: user.avatarKey,
  };
}

export async function updateProfile(userId: number, { name, university, group }: ProfileUpdate): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { name, university, groupName: group } });
}

export async function changeAvatar(userId: number, image: UploadedImage): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const previousAvatarKey = user.avatarKey;

  const avatarKey = await uploadFile(`avatar-${userId}`, image.body, image.contentType);
  await prisma.user.update({ where: { id: userId }, data: { avatarKey } });
  await deleteFile(previousAvatarKey);

  return avatarKey;
}
