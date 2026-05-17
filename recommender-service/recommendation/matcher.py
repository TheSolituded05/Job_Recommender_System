import spacy
from typing import List

try:
    nlp = spacy.load("en_core_web_sm")
except:
    import spacy.cli
    spacy.cli.download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

SKILL_TAXONOMY = {
    "javascript": ["javascript", "js", "es6"],
    "python": ["python", "py", "python3"],
    "react": ["react", "reactjs", "react.js"],
    "node.js": ["node.js", "nodejs", "node"],
    "machine learning": ["machine learning", "ml"],
    "data science": ["data science"],
    "sql": ["sql", "mysql", "postgresql", "postgres"],
    "java": ["java"],
    "devops": ["devops"],
    "aws": ["aws", "amazon web services"],
    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"]
}

NORMALIZATION_MAP = {}
for canonical, variants in SKILL_TAXONOMY.items():
    for variant in variants:
        NORMALIZATION_MAP[variant] = canonical

def extract_skills_from_text(text: str) -> List[str]:
    text_lower = text.lower()
    doc = nlp(text_lower)
    
    extracted = set()
    
    for token in doc:
        if token.text in NORMALIZATION_MAP:
            extracted.add(NORMALIZATION_MAP[token.text])
            
    for canonical, variants in SKILL_TAXONOMY.items():
        if canonical in extracted: continue
        for variant in variants:
            if " " in variant and variant in text_lower:
                extracted.add(canonical)
                break

    return list(extracted)
