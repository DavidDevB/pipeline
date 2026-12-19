// Exemple vide de la couche service : logique métier, appelle la couche données.
import { getExample } from "@/data/example.repository";

export function getExampleMessage(): string {
  return getExample();
}
