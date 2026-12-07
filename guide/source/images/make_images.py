"""Génère les figures photo du guide « Devenir architecte IA ».

Photos : scikit-image (chelsea = CC0 Stefan van der Walt ; coffee = CC0 Rachel Michetti).
Tout est calculé ici : convolutions réelles, patchs ViT, bruitage DDPM, augmentations.
"""
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle
from scipy.signal import convolve2d
from skimage import data, color, transform, util

import os
OUT = os.path.dirname(os.path.abspath(__file__))
INK = "#1F2937"
QUIET = "#6B7280"
ACCENT = "#2F6FEB"
RULE = "#D1D5DB"

plt.rcParams.update({
    "font.family": "Inter",
    "font.size": 15,
    "text.color": INK,
    "axes.edgecolor": RULE,
    "figure.facecolor": "white",
    "savefig.facecolor": "white",
})


def clean(ax):
    ax.set_xticks([])
    ax.set_yticks([])
    for s in ax.spines.values():
        s.set_visible(False)


# ---------------------------------------------------------------------------
# 1. Ce que « voit » une couche de convolution
# ---------------------------------------------------------------------------
def fig_cnn():
    rgb = data.chelsea()                      # (300, 451, 3)
    gray = color.rgb2gray(rgb)                # valeurs 0..1
    kernels = [
        ("Contours verticaux", np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], float)),
        ("Contours horizontaux", np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], float)),
        ("Contours diagonaux", np.array([[2, 1, 0], [1, 0, -1], [0, -1, -2]], float)),
        ("Netteté", np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], float)),
    ]
    maps = []
    for name, k in kernels:
        # corrélation (ce que font les frameworks) = convolution avec le noyau retourné
        m = convolve2d(gray, k[::-1, ::-1], mode="same", boundary="symm")
        maps.append((name, k, m))

    FW, FH = 16.0, 14.2
    ratio = 300 / 451
    fig = plt.figure(figsize=(FW, FH))

    def place(x, y, wfrac):
        hfrac = wfrac * FW * ratio / FH
        return fig.add_axes([x, y, wfrac, hfrac]), hfrac

    # Ligne 1 : photo d'entrée
    fig.text(0.5, 0.975, "1 · Entrée : une photo de 300 × 451 pixels, 3 canaux (R, V, B)",
             ha="center", va="top", fontsize=19, fontweight="semibold", color=INK)
    ax, hh = place(0.5 - 0.17, 0.945 - 0.34 * FW * ratio / FH, 0.34)
    ax.imshow(rgb); clean(ax)

    # Ligne 2 : quatre filtres, quatre cartes de caractéristiques
    y_title2 = 0.66
    fig.text(0.5, y_title2, "2 · Quatre filtres 3 × 3 glissent sur l'image : chacun produit sa carte de caractéristiques",
             ha="center", va="top", fontsize=19, fontweight="semibold", color=INK)
    fig.text(0.5, y_title2 - 0.027, "rouge = réponse positive forte · bleu = réponse négative forte · blanc = rien à signaler",
             ha="center", va="top", fontsize=14, color=QUIET)
    pw, gap = 0.215, 0.023
    x0 = 0.5 - (4 * pw + 3 * gap) / 2
    hfrac = pw * FW * ratio / FH
    y2 = y_title2 - 0.075 - hfrac
    for j, (name, k, m) in enumerate(maps):
        ax, _ = place(x0 + j * (pw + gap), y2, pw)
        if name == "Netteté":
            ax.imshow(np.clip(m, 0, 1), cmap="gray", vmin=0, vmax=1)
        else:
            lim = np.percentile(np.abs(m), 99)
            ax.imshow(m, cmap="RdBu_r", vmin=-lim, vmax=lim)
        clean(ax)
        ax.set_title(name, fontsize=17, fontweight="semibold", pad=8)
        txt = "\n".join("  ".join(f"{int(v):>2d}" for v in row) for row in k)
        ax.text(0.5, -0.07, txt, transform=ax.transAxes, ha="center", va="top",
                fontsize=15, family="DejaVu Sans Mono", color=INK,
                bbox=dict(boxstyle="round,pad=0.45", fc="#F3F4F6", ec=RULE))

    # Ligne 3 : ReLU puis max-pooling sur la carte « contours verticaux »
    m = maps[0][2]
    relu = np.maximum(m, 0)
    h, w = relu.shape
    pooled = relu[: h // 2 * 2, : w // 2 * 2].reshape(h // 2, 2, w // 2, 2).max(axis=(1, 3))
    lim = np.percentile(np.abs(m), 99)
    y_title3 = 0.305
    fig.text(0.5, y_title3, "3 · On garde les réponses positives, puis on résume chaque carré de 2 × 2 pixels par son maximum",
             ha="center", va="top", fontsize=19, fontweight="semibold", color=INK)
    big, small, gx = 0.27, 0.135, 0.07
    total = big + gx + big + gx + small
    xs = 0.5 - total / 2
    hb = big * FW * ratio / FH
    yb = y_title3 - 0.07 - hb
    hs = small * FW * ratio / FH
    specs = [
        (xs, yb, big, m, "Carte « contours verticaux »", "RdBu_r", -lim, lim, f"{h} × {w} valeurs"),
        (xs + big + gx, yb, big, relu, "Après ReLU : max(0, x)", "magma", 0, lim, "les valeurs négatives passent à 0"),
        (xs + 2 * (big + gx), yb + (hb - hs) / 2, small, pooled, "Max-pooling 2 × 2", "magma", 0, lim, f"{pooled.shape[0]} × {pooled.shape[1]}\n4 fois moins de valeurs"),
    ]
    axes = []
    for (x, y, wf, img, title, cmap, vmin, vmax, sub) in specs:
        ax, _ = place(x, y, wf)
        ax.imshow(img, cmap=cmap, vmin=vmin, vmax=vmax)
        clean(ax)
        ax.set_title(title, fontsize=16, fontweight="semibold", pad=8)
        ax.text(0.5, -0.06, sub, transform=ax.transAxes, ha="center", va="top", fontsize=13.5, color=QUIET)
        axes.append(ax)
    for a_, b_ in [(axes[0], axes[1]), (axes[1], axes[2])]:
        p0 = a_.get_position(); p1 = b_.get_position()
        y = p0.y0 + p0.height / 2
        fig.add_artist(FancyArrowPatch((p0.x1 + 0.012, y), (p1.x0 - 0.012, y), transform=fig.transFigure,
                                       arrowstyle="-|>", mutation_scale=24, color=ACCENT, lw=2.4))
    fig.savefig(f"{OUT}/cnn_ce_que_voit_un_filtre.png", dpi=110, bbox_inches="tight", pad_inches=0.3)
    plt.close(fig)


# ---------------------------------------------------------------------------
# 2. Augmentation de données
# ---------------------------------------------------------------------------
def fig_augment():
    rng = np.random.default_rng(7)
    img = util.img_as_float(data.coffee())   # (400, 600, 3)
    h, w, _ = img.shape
    flip = img[:, ::-1]
    # recadrage aléatoire (65 % de la surface) puis redimensionnement à la taille d'origine
    ch, cw = int(h * 0.8), int(w * 0.8)
    y0 = rng.integers(0, h - ch); x0 = rng.integers(0, w - cw)
    crop = transform.resize(img[y0:y0 + ch, x0:x0 + cw], (h, w), anti_aliasing=True)
    rot = transform.rotate(img, 15, mode="reflect")
    jitter = np.clip((img - 0.5) * 1.35 + 0.5 + 0.08, 0, 1)
    jitter = np.clip(jitter * np.array([1.08, 1.0, 0.86]), 0, 1)
    erase = img.copy()
    ey, ex = 120, 330
    erase[ey:ey + 110, ex:ex + 150] = rng.random((110, 150, 3))
    panels = [
        (img, "Originale"),
        (flip, "Miroir horizontal"),
        (crop, "Recadrage aléatoire + zoom"),
        (rot, "Rotation de 15°"),
        (jitter, "Luminosité, contraste, couleur"),
        (erase, "Effacement aléatoire d'une zone"),
    ]
    fig, axs = plt.subplots(2, 3, figsize=(16, 8.6), gridspec_kw={"hspace": 0.22, "wspace": 0.06})
    for ax, (im, t) in zip(axs.flat, panels):
        ax.imshow(im)
        clean(ax)
        ax.set_title(t, fontsize=17, fontweight="semibold", pad=8)
    axs.flat[0].patch.set_edgecolor(ACCENT)
    for s in axs.flat[0].spines.values():
        s.set_visible(True); s.set_edgecolor(ACCENT); s.set_linewidth(3)
    fig.suptitle("Une seule photo, six exemples d'entraînement : l'étiquette « tasse de café » reste vraie pour chacun",
                 fontsize=19, fontweight="semibold", y=0.97)
    fig.savefig(f"{OUT}/augmentation_de_donnees.png", dpi=110, bbox_inches="tight", pad_inches=0.3)
    plt.close(fig)


# ---------------------------------------------------------------------------
# 3. Vision Transformer : l'image devient une séquence de patchs
# ---------------------------------------------------------------------------
def fig_vit():
    rgb = util.img_as_float(data.chelsea())
    h, w, _ = rgb.shape
    side = min(h, w)
    xc = (w - side) // 2 + 20
    sq = rgb[:, xc:xc + side]
    img = transform.resize(sq, (224, 224), anti_aliasing=True)
    P = 16
    n = 224 // P  # 14

    fig = plt.figure(figsize=(16, 8.4))
    gs = fig.add_gridspec(2, 3, height_ratios=[1, 0.36], width_ratios=[1, 1, 1.05], hspace=0.12, wspace=0.16)

    ax = fig.add_subplot(gs[0, 0])
    ax.imshow(img)
    for k in range(1, n):
        ax.axhline(k * P - 0.5, color="white", lw=1.1)
        ax.axvline(k * P - 0.5, color="white", lw=1.1)
    clean(ax)
    ax.set_title("1 · Découper en patchs", fontsize=17, fontweight="semibold", pad=10)
    ax.text(0.5, -0.04, "224 × 224 px → 196 patchs de 16 × 16", transform=ax.transAxes, ha="center", va="top", fontsize=13.5, color=QUIET)

    ax = fig.add_subplot(gs[0, 1])
    gap = 4
    canvas = np.ones((n * P + (n - 1) * gap, n * P + (n - 1) * gap, 3))
    for i in range(n):
        for j in range(n):
            canvas[i * (P + gap): i * (P + gap) + P, j * (P + gap): j * (P + gap) + P] = img[i * P:(i + 1) * P, j * P:(j + 1) * P]
    ax.imshow(canvas)
    clean(ax)
    ax.set_title("2 · Un patch = un « mot » visuel", fontsize=17, fontweight="semibold", pad=10)
    ax.text(0.5, -0.04, "16 × 16 × 3 = 768 nombres par patch", transform=ax.transAxes, ha="center", va="top", fontsize=13.5, color=QUIET)

    ax = fig.add_subplot(gs[0, 2])
    clean(ax)
    ax.set_xlim(0, 10); ax.set_ylim(0, 10)
    ax.set_title("3 · Patch → vecteur appris", fontsize=17, fontweight="semibold", pad=10)
    # un patch agrandi et sa mise à plat
    pz = img[4 * P:5 * P, 6 * P:7 * P]
    ax.imshow(pz, extent=(0.4, 3.6, 5.6, 8.8))
    ax.add_patch(Rectangle((0.4, 5.6), 3.2, 3.2, fill=False, ec=ACCENT, lw=2.5))
    ax.text(2.0, 5.1, "patch n° 63", ha="center", fontsize=14, color=QUIET)
    ax.annotate("", xy=(5.2, 7.2), xytext=(3.9, 7.2), arrowprops=dict(arrowstyle="-|>", color=ACCENT, lw=2.2))
    vec = pz.reshape(-1, 3).mean(axis=1)[:24]
    for k, v in enumerate(vec):
        ax.add_patch(Rectangle((5.5 + (k % 4) * 0.98, 8.6 - (k // 4) * 0.52), 0.9, 0.44, color=plt.cm.Blues(0.25 + 0.7 * v)))
    ax.text(7.45, 5.1, "768 dimensions (ViT-Base)", ha="center", fontsize=14, color=QUIET)
    ax.text(5.0, 3.6, "+ encodage de position (n° 63)", ha="center", fontsize=15, color=INK)
    ax.text(5.0, 2.4, "+ un jeton spécial [CLS] en tête", ha="center", fontsize=15, color=INK)
    ax.text(5.0, 1.2, "= 197 jetons envoyés au Transformer", ha="center", fontsize=15, fontweight="semibold", color=ACCENT)

    # séquence de jetons
    ax = fig.add_subplot(gs[1, :])
    clean(ax)
    ax.set_xlim(0, 100); ax.set_ylim(0, 10)
    ax.add_patch(Rectangle((0.5, 2.5), 5, 5, fc="#E5E7EB", ec=INK, lw=1.2))
    ax.text(3.0, 5.0, "CLS", ha="center", va="center", fontsize=13, fontweight="semibold")
    order = list(range(14)) + [None] + [194, 195]
    x = 7.0
    for idx in order:
        if idx is None:
            ax.text(x + 2.5, 5.0, "…", ha="center", va="center", fontsize=28, color=QUIET)
            x += 6
            continue
        i, j = divmod(idx, n)
        ax.imshow(img[i * P:(i + 1) * P, j * P:(j + 1) * P], extent=(x, x + 5, 2.5, 7.5))
        ax.text(x + 2.5, 0.9, str(idx + 1), ha="center", fontsize=11.5, color=QUIET)
        x += 5.6
    ax.set_xlim(0, x + 1)
    ax.set_aspect("equal")
    ax.text(0.5, 9.3, "4 · Le Transformer voit une phrase de 197 jetons, lue de gauche à droite et de haut en bas",
            fontsize=16.5, fontweight="semibold", color=INK)
    fig.savefig(f"{OUT}/vit_image_en_patchs.png", dpi=110, bbox_inches="tight", pad_inches=0.3)
    plt.close(fig)


# ---------------------------------------------------------------------------
# 4. Diffusion : processus direct (bruitage) exact d'un DDPM
# ---------------------------------------------------------------------------
def fig_diffusion():
    rng = np.random.default_rng(42)
    x0 = util.img_as_float(data.chelsea()) * 2 - 1      # données dans [-1, 1], comme un DDPM
    T = 1000
    betas = np.linspace(1e-4, 0.02, T)
    abar = np.cumprod(1 - betas)
    steps = [0, 100, 200, 300, 500, 1000]
    eps = rng.standard_normal(x0.shape)
    fig, axs = plt.subplots(1, len(steps), figsize=(18, 4.3))
    vals = {}
    for ax, t in zip(axs, steps):
        if t == 0:
            xt = x0; a = 1.0
        else:
            a = abar[t - 1]
            xt = np.sqrt(a) * x0 + np.sqrt(1 - a) * eps
        vals[t] = a
        ax.imshow(np.clip((xt + 1) / 2, 0, 1))
        clean(ax)
        ax.set_title(f"t = {t}", fontsize=17, fontweight="semibold", pad=6)
        ax.text(0.5, -0.06, ("part du signal : " + f"{np.sqrt(a):.2f}".replace(".", ",")), transform=ax.transAxes,
                ha="center", va="top", fontsize=13.5, color=QUIET)
    fig.subplots_adjust(wspace=0.06, top=0.8, bottom=0.22)
    p0 = axs[0].get_position(); p1 = axs[-1].get_position()
    fig.add_artist(FancyArrowPatch((p0.x0, 0.905), (p1.x1, 0.905), transform=fig.transFigure,
                                   arrowstyle="-|>", mutation_scale=24, color=QUIET, lw=2))
    fig.text((p0.x0 + p1.x1) / 2, 0.935, "Processus direct : on ajoute un peu de bruit gaussien à chaque pas (fixé, rien à apprendre)",
             ha="center", fontsize=15.5, color=INK)
    fig.add_artist(FancyArrowPatch((p1.x1, 0.1), (p0.x0, 0.1), transform=fig.transFigure,
                                   arrowstyle="-|>", mutation_scale=24, color=ACCENT, lw=2.4))
    fig.text((p0.x0 + p1.x1) / 2, 0.035, "Processus inverse : un réseau apprend à retirer le bruit, pas à pas — c'est lui qui génère",
             ha="center", fontsize=15.5, fontweight="semibold", color=ACCENT)
    fig.savefig(f"{OUT}/diffusion_bruitage.png", dpi=110, bbox_inches="tight", pad_inches=0.3)
    plt.close(fig)
    return vals


if __name__ == "__main__":
    fig_cnn()
    fig_augment()
    fig_vit()
    v = fig_diffusion()
    print({k: round(float(a), 4) for k, a in v.items()})
