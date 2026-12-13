import { prisma } from "../db";
import { UploadedImage } from "../middleware/upload";
import { deleteFile, uploadFile } from "../storage";

export type SubjectPhotos = Record<string, string>;

export async function getPhotos(userId: number): Promise<SubjectPhotos> {
  const photos = await prisma.subjectPhoto.findMany({ where: { userId } });
  return Object.fromEntries(photos.map((photo) => [photo.subject, photo.fileKey]));
}

export async function changePhoto(userId: number, subject: string, image: UploadedImage): Promise<string> {
  const photoId = { userId_subject: { userId, subject } };
  const previousPhoto = await prisma.subjectPhoto.findUnique({ where: photoId });

  const fileKey = await uploadFile(`subject-${userId}`, image.body, image.contentType);
  await prisma.subjectPhoto.upsert({
    where: photoId,
    create: { userId, subject, fileKey },
    update: { fileKey },
  });
  await deleteFile(previousPhoto?.fileKey);

  return fileKey;
}
