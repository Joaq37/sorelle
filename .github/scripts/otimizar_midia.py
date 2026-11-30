"""Diminui fotos e vídeos enviados pelo painel antes de publicar o site.

Roda no GitHub Actions (.github/workflows/publicar.yml) a cada alteração.

Fotos (assets/fotos):
  - gira conforme a orientação do celular e remove os dados da câmera
    (inclusive a localização GPS que muitos celulares gravam na foto);
  - lado maior com no máximo 1600 px, JPEG com qualidade 82;
  - PNG sem transparência vira JPG (bem mais leve) e os dados são atualizados.

Vídeos (assets/videos):
  - convertidos para MP4 (H.264), lado maior com no máximo 1280 px, sem som,
    no máximo 60 segundos, sem metadados (localização) e prontos para web.

Arquivos já otimizados são ignorados, então rodar de novo não estraga nada.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageOps
from PIL.PngImagePlugin import PngInfo

RAIZ = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
FOTOS = RAIZ / "assets" / "fotos"
VIDEOS = RAIZ / "assets" / "videos"
DADOS = RAIZ / "dados"

LADO_FOTO = 1600
QUALIDADE = 82
BYTES_OK = 450 * 1024          # foto abaixo disso, sem EXIF e no tamanho certo, fica como está
LADO_VIDEO = 1280
SEGUNDOS_VIDEO = 60
MARCA = "sorelle-otimizado"     # gravada no arquivo para não processar de novo
MARCA_VIDEO = MARCA

EXT_FOTO = {".jpg", ".jpeg", ".png", ".webp"}
EXT_VIDEO = {".mp4", ".mov", ".webm", ".m4v"}

renomeados: dict[str, str] = {}   # caminho antigo → novo (relativos à raiz, com "/")
mudou = False


def rel(p: Path) -> str:
    return p.relative_to(RAIZ).as_posix()


def kb(n: int) -> str:
    return f"{n / 1024:.0f} KB"


def livre(destino: Path) -> Path:
    """Evita sobrescrever um arquivo diferente que já tenha o mesmo nome."""
    if not destino.exists():
        return destino
    i = 1
    while True:
        alt = destino.with_name(f"{destino.stem}-{i}{destino.suffix}")
        if not alt.exists():
            return alt
        i += 1


# ----------------------------------------------------------------- fotos

def tem_exif(img: Image.Image) -> bool:
    try:
        return len(img.getexif()) > 0
    except Exception:
        return "exif" in img.info


def tem_transparencia(img: Image.Image) -> bool:
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        alfa = img.convert("RGBA").getchannel("A")
        return alfa.getextrema()[0] < 255
    return False


def marcado(img: Image.Image) -> bool:
    for chave in ("comment", "Comment", "sorelle"):
        valor = img.info.get(chave)
        if isinstance(valor, bytes):
            valor = valor.decode("utf-8", "ignore")
        if isinstance(valor, str) and MARCA in valor:
            return True
    return False


def otimizar_foto(arq: Path) -> None:
    global mudou
    antes = arq.stat().st_size
    try:
        with Image.open(arq) as original:
            original.load()
            exif = tem_exif(original)
            largura, altura = original.size
            ext = arq.suffix.lower()
            png_transparente = ext == ".png" and tem_transparencia(original)

            ja_feito = marcado(original)
            precisa = (
                max(largura, altura) > LADO_FOTO
                or exif
                or (antes > BYTES_OK and not ja_feito and ext != ".webp")
                or (ext == ".png" and not png_transparente)
            )
            if not precisa:
                return

            img = ImageOps.exif_transpose(original)
    except Exception as erro:  # arquivo corrompido ou formato estranho: não mexe
        print(f"  ! não consegui abrir {rel(arq)}: {erro}")
        return

    if max(img.size) > LADO_FOTO:
        img.thumbnail((LADO_FOTO, LADO_FOTO), Image.LANCZOS)

    destino = arq
    if ext == ".png" and not png_transparente:
        destino = livre(arq.with_suffix(".jpg"))
        ext = ".jpg"

    tmp = destino.with_name(destino.name + ".tmp")
    if ext in (".jpg", ".jpeg"):
        img = img.convert("RGB")
        opcoes = dict(optimize=True, progressive=True, comment=MARCA.encode())
        img.save(tmp, "JPEG", quality=QUALIDADE, **opcoes)
        if tmp.stat().st_size > BYTES_OK * 1.6:  # ainda pesada: aperta um pouco mais
            img.save(tmp, "JPEG", quality=72, **opcoes)
    elif ext == ".webp":
        img.save(tmp, "WEBP", quality=80, method=6)
    else:  # PNG com transparência
        info = PngInfo()
        info.add_text("sorelle", MARCA)
        img.save(tmp, "PNG", optimize=True, pnginfo=info)

    # Sempre grava a versão nova: ela leva a marca e não será processada de novo.
    depois = tmp.stat().st_size
    os.replace(tmp, destino)
    if destino != arq:
        arq.unlink()
        renomeados[rel(arq)] = rel(destino)
    mudou = True
    print(f"  foto  {rel(arq)} → {rel(destino)}  {largura}x{altura} → {img.size[0]}x{img.size[1]}  {kb(antes)} → {kb(depois)}")


# ----------------------------------------------------------------- vídeos

def achar_ffmpeg() -> str | None:
    caminho = shutil.which("ffmpeg")
    if caminho:
        return caminho
    try:  # alternativa para testes locais
        import imageio_ffmpeg  # type: ignore
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def ja_otimizado(ffmpeg: str, arq: Path) -> bool:
    if arq.suffix.lower() != ".mp4":
        return False
    saida = subprocess.run([ffmpeg, "-hide_banner", "-i", str(arq)], capture_output=True, text=True, errors="replace")
    return MARCA_VIDEO in saida.stderr


def otimizar_video(ffmpeg: str, arq: Path) -> None:
    global mudou
    if ja_otimizado(ffmpeg, arq):
        return
    antes = arq.stat().st_size
    destino = arq.with_suffix(".mp4") if arq.suffix.lower() != ".mp4" else arq
    if destino != arq:
        destino = livre(destino)
    tmp = destino.with_name(destino.stem + ".tmp.mp4")
    escala = (
        f"scale=w='if(gte(iw,ih),min({LADO_VIDEO},iw),-2)':h='if(gte(iw,ih),-2,min({LADO_VIDEO},ih))',"
        "scale=trunc(iw/2)*2:trunc(ih/2)*2"
    )
    comando = [
        ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(arq),
        "-t", str(SEGUNDOS_VIDEO), "-an", "-map_metadata", "-1",
        "-vf", escala, "-r", "30",
        "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-metadata", f"comment={MARCA_VIDEO}",
        str(tmp),
    ]
    resultado = subprocess.run(comando, capture_output=True, text=True, errors="replace")
    if resultado.returncode != 0 or not tmp.exists():
        print(f"  ! não consegui converter {rel(arq)}: {resultado.stderr.strip()[-400:]}")
        if tmp.exists():
            tmp.unlink()
        return
    os.replace(tmp, destino)
    if destino != arq:
        arq.unlink()
        renomeados[rel(arq)] = rel(destino)
    mudou = True
    print(f"  vídeo {rel(arq)} → {rel(destino)}  {kb(antes)} → {kb(destino.stat().st_size)}")


# ----------------------------------------------------------------- dados

def atualizar_referencias() -> None:
    """Troca nos arquivos de dados os caminhos de arquivos que mudaram de extensão."""
    if not renomeados:
        return
    trocas: dict[str, str] = {}
    for velho, novo in renomeados.items():
        trocas[velho] = novo
        trocas["/" + velho] = "/" + novo

    def trocar(valor):
        if isinstance(valor, str):
            return trocas.get(valor, valor)
        if isinstance(valor, list):
            return [trocar(v) for v in valor]
        if isinstance(valor, dict):
            return {k: trocar(v) for k, v in valor.items()}
        return valor

    for arq in sorted(DADOS.glob("*.json")):
        texto = arq.read_text(encoding="utf-8")
        dados = json.loads(texto)
        novos = trocar(dados)
        if novos != dados:
            arq.write_text(json.dumps(novos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(f"  dados {rel(arq)} atualizado com os novos nomes")


# ----------------------------------------------------------------- main

def arquivos(pasta: Path, extensoes: set[str]) -> list[Path]:
    if not pasta.exists():
        return []
    return sorted(
        p for p in pasta.rglob("*")
        if p.is_file() and p.suffix.lower() in extensoes and not re.search(r"\.tmp(\.mp4)?$", p.name)
    )


def main() -> None:
    print("Fotos:")
    for arq in arquivos(FOTOS, EXT_FOTO):
        otimizar_foto(arq)

    videos = arquivos(VIDEOS, EXT_VIDEO)
    if videos:
        print("Vídeos:")
        ffmpeg = achar_ffmpeg()
        if not ffmpeg:
            print("  ! ffmpeg não encontrado; vídeos não foram convertidos")
        else:
            for arq in videos:
                otimizar_video(ffmpeg, arq)

    atualizar_referencias()

    print("Algo mudou." if mudou else "Nada para diminuir.")
    saida = os.environ.get("GITHUB_OUTPUT")
    if saida:
        with open(saida, "a", encoding="utf-8") as f:
            f.write(f"mudou={'true' if mudou else 'false'}\n")


if __name__ == "__main__":
    main()
