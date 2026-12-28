import type { Metadata, Viewport } from "next";
import { Dono } from "@/components/Dono";

export const metadata: Metadata = { title: "Gume, agenda do dono", description: "A agenda do dia da barbearia Gume, com clientes de exemplo.", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#f0f0d8" };

export default function PaginaDono() { return <Dono />; }
