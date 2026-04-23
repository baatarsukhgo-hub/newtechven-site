import { ProductGallery, type ProductCard } from "./ProductGallery";

const PRODUCT_CARDS: ProductCard[] = [
  {
    title: "Тэгш өнцөгт хоолой",
    imageSrc: "/images/product/Durvuljin%20hooloi.png",
    imageAlt: "Тэгш өнцөгт хоолой",
  },
  {
    title: "Спирал хоолой",
    imageSrc: "/images/product/buurunhii%20hooloi.png",
    imageAlt: "Спирал хоолой",
  },
  {
    title: "Дулаалгатай хоолой",
    imageSrc: "/images/product/dulaalgatai%20hooloi.png",
    imageAlt: "Дулаалгатай хоолой",
  },
  {
    title: "Холбох хэрэгсэл",
    imageSrc: "/images/product/holboh%20heregsel.png",
    imageAlt: "Холбох хэрэгсэл",
  },
  {
    title: "Бүх төрлийн хайрцаг",
    imageSrc: "/images/product/hairtsag.png",
    imageAlt: "Бүх төрлийн хайрцаг",
  },
  {
    title: "Бусад",
    imageSrc: "/images/product/busad.png",
    imageAlt: "Бусад",
  },
];

export default function ProductsPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10">
      <ProductGallery cards={PRODUCT_CARDS} />

    </section>
  );
}
