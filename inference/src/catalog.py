CATALOG = [
    {"code": "lentejas", "kit": "alimentacion", "prompts": ["bag of lentils", "paquete de lentejas"]},
    {"code": "arroz", "kit": "alimentacion", "prompts": ["bag of rice", "arroz"]},
    {"code": "atun", "kit": "alimentacion", "prompts": ["canned tuna", "lata de atun"]},
    {"code": "aceite", "kit": "alimentacion", "prompts": ["cooking oil", "aceite"]},
    {"code": "avena", "kit": "alimentacion", "prompts": ["oats", "avena"]},
    {"code": "leche", "kit": "alimentacion", "prompts": ["milk carton", "leche"]},
    {"code": "pasta", "kit": "alimentacion", "prompts": ["pasta", "pasta"]},
    {"code": "frijoles", "kit": "alimentacion", "prompts": ["beans", "frijoles"]},
    {"code": "azucar", "kit": "alimentacion", "prompts": ["bag of sugar", "azucar"]},
    {"code": "agua", "kit": "alimentacion", "prompts": ["bottled water", "botella de agua"]},
    {"code": "jabon", "kit": "aseo", "prompts": ["bar of soap", "jabon"]},
    {"code": "pasta_dental", "kit": "aseo", "prompts": ["toothpaste", "pasta dental"]},
    {"code": "champu", "kit": "aseo", "prompts": ["shampoo", "champu"]},
    {"code": "toallas_humedas", "kit": "aseo", "prompts": ["wet wipes", "toallas humedas"]},
    {"code": "papel_higienico", "kit": "aseo", "prompts": ["toilet paper", "papel higienico"]},
    {"code": "cepillo_dental", "kit": "aseo", "prompts": ["toothbrush", "cepillo dental"]},
    {"code": "camiseta", "kit": "ropa", "prompts": ["t-shirt", "camiseta"]},
    {"code": "pantalon", "kit": "ropa", "prompts": ["pants", "pantalon"]},
    {"code": "zapatos", "kit": "ropa", "prompts": ["shoes", "zapatos"]},
    {"code": "calcetines", "kit": "ropa", "prompts": ["socks", "calcetines"]},
    {"code": "panales", "kit": "bebe", "prompts": ["pack of diapers", "panales"]},
    {"code": "leche_formula", "kit": "bebe", "prompts": ["baby formula", "leche de formula"]},
    {"code": "toallitas_bebe", "kit": "bebe", "prompts": ["baby wipes", "toallitas de bebe"]},
    {"code": "cobija", "kit": "abrigo", "prompts": ["blanket", "cobija"]},
    {"code": "chaqueta", "kit": "abrigo", "prompts": ["jacket", "chaqueta"]},
]

BY_CODE = {row["code"]: row for row in CATALOG}
MODEL_ID = "clip-vit-base-patch32"
MODEL_VERSION = "openai/clip-vit-base-patch32"
THRESHOLD = 0.8
