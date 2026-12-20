import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import sharp from "sharp";

const crops = [
  { suffix: "square.webp", width: 560, height: 560 },
  { suffix: "classic.webp", width: 720, height: 540 },
  { suffix: "wide.jpg", width: 800, height: 450 }
];

export async function getStaticPaths() {
  return (await getCollection("recipes")).flatMap(({ slug, data }) =>
    crops.map(({ suffix, width, height }) => ({
      params: { file: slug + "-" + suffix },
      props: { src: data.coverImage, width, height }
    }))
  );
}

export const GET: APIRoute = async ({ params, props }) => {
  const jpeg = params.file!.endsWith(".jpg");
  const crop = sharp("public" + props.src).resize(props.width, props.height, { fit: "cover", withoutEnlargement: true });
  const bytes = await (jpeg ? crop.jpeg({ quality: 84 }) : crop.webp({ quality: 78 })).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": jpeg ? "image/jpeg" : "image/webp" } });
};
