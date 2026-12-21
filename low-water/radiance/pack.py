"""Encode baked, numeric lookup tables as textures in the offline build."""
from pathlib import Path
import sys
from PIL import Image

here = Path(__file__).resolve().parent
configs = {
    'bounce': ((1504, 2016), 97),
    'sashes': ((4032, 3264), 89),
    'eaves': ((4096, 4096), 91),
    'stone': ((2048, 2048), 95)
}
for field in sys.argv[2:] or ['bounce']:
    size, quality = configs[field]
    texels = (Path(sys.argv[1]) / (field + ".rgb")).read_bytes()
    assert len(texels) == size[0] * size[1] * 3
    output = (Path(sys.argv[1]) / "stone.id").read_text().strip() if field == "stone" else field
    Image.frombytes("RGB", size, texels).save(
        here.parent / "maps" / (output + ".jpg"), quality=quality, subsampling=0, optimize=True
    )
