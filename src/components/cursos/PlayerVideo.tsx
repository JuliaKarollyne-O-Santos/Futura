"use client";

import { useEffect, useRef } from "react";
import { CirclePlay } from "lucide-react";

// Player das aulas em vídeo. Aceita MP4 ou HLS (.m3u8, o formato gerado pelo FFmpeg no Supabase Storage).
// Enquanto a aula não tem vídeo cadastrado, mostra um aviso no lugar.
export default function PlayerVideo({ url, titulo }: { url: string | null; titulo: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || !url || !url.endsWith(".m3u8")) return;
    // O Safari toca HLS direto; nos outros navegadores usamos o hls.js
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
      return;
    }
    let cancelado = false;
    let destruir: (() => void) | undefined;
    import("hls.js").then(({ default: Hls }) => {
      if (cancelado || !Hls.isSupported()) return;
      const hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(video);
      destruir = () => hls.destroy();
    });
    return () => {
      cancelado = true;
      destruir?.();
    };
  }, [url]);

  if (!url) {
    return (
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-[#111014] text-center text-white">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-secundaria/35 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-primaria/40 blur-3xl" />
        <div className="relative px-6">
          <CirclePlay className="mx-auto h-16 w-16 text-detalhes" strokeWidth={1.4} aria-hidden="true" />
          <p className="mt-3 text-lg font-bold">Vídeo da aula “{titulo}”</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-white/75">
            O vídeo desta aula ainda não foi publicado. Enquanto isso, o resumo está logo abaixo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <video
      ref={ref}
      controls
      playsInline
      src={url.endsWith(".m3u8") ? undefined : url}
      className="aspect-video w-full rounded-lg bg-black"
      aria-label={`Vídeo da aula ${titulo}`}
    />
  );
}
