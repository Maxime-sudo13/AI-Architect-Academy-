"""Convertit les 4 photos pédagogiques (guide/source/images/*.png) en WebP pour la page du guide (guide/site/img/)."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'source', 'images')
DST = os.path.join(HERE, '..', 'site', 'img')
PAIRS = [('augmentation_de_donnees.png', 'augmentation.webp'), ('cnn_ce_que_voit_un_filtre.png', 'cnn-filtres.webp'),
         ('vit_image_en_patchs.png', 'vit-patchs.webp'), ('diffusion_bruitage.png', 'diffusion.webp')]
os.makedirs(DST, exist_ok=True)
for src, dst in PAIRS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    im.save(os.path.join(DST, dst), 'WEBP', quality=84, method=6)
    print(dst, im.size)
