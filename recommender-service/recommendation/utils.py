import re

def extract_email(text: str):
    match = re.search(r'[\w\.-]+@[\w\.-]+', text)
    return match.group(0) if match else None

def extract_name(text: str):
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if lines:
        for line in lines[:3]:
            if len(line.split()) <= 3 and not any(kw in line.lower() for kw in ['resume', 'cv', 'curriculum', 'profile']):
                return line
    return None

def extract_experience(text: str):
    match = re.search(r'(\d+)\+?\s*years?', text, re.IGNORECASE)
    if match:
        return int(match.group(1))
    return None
