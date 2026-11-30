import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function publicAssetPath(path: string) {
  if (path.startsWith("/") && !path.startsWith("//")) {
    return (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + path
  }
  return path
}
