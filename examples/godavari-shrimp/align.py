# script segments (line index, start, end, Tanglish text) -> data/lines.json + data/words.json, words spread by syllables
import json, re, sys
SEG = [
 (0, 0.88, 5.03, "Bhimavaram lo farmers, vari panta aapesi... polam lo royyalu penchadam start chesaru."),
 (1, 5.55, 6.15, "Enduku?"),
 (1, 6.30, 10.03, "Endukante vari kante, royyalaki chala ekkuva dabbulu vastayi."),
 (2, 10.55, 12.07, "Kaani modatlo andaru navvaru."),
 (2, 12.47, 13.33, "\"Polam lo royyala?"),
 (2, 13.74, 14.56, "Pichhi pani!\" annaru."),
 (3, 15.40, 16.82, "Aina farmers aapaledu."),
 (3, 16.84, 19.74, "Ninety's lo \"black tiger\" ane pedda royyalu penchaaru."),
 (3, 20.30, 21.24, "Baaga dabbulu vachhayi."),
 (4, 21.77, 25.09, "Aa dabbulu chusi, andaru tama polaalni cheruvulu ga marchesaru."),
 (5, 25.53, 27.44, "Kaani appude oka pedda problem vachhindi."),
 (5, 27.88, 28.75, "White spot ane virus."),
 (6, 28.80, 32.32, "Okka raatri lo cheruvu lo royyalu anni chachhipoyayi."),
 (6, 32.63, 34.48, "Okka cheruvu, tarvata padi,"),
 (6, 34.82, 35.45, "tarvata vandalu."),
 (7, 36.01, 38.39, "Mari Bhimavaram malli ela nilabadindi?"),
 (7, 38.72, 40.85, "Two thousand nine lo oka kotha royya vachhindi."),
 (7, 41.05, 42.55, "Daani peru Vannamei."),
 (8, 42.62, 44.04, "Idi chala fast ga perugutundi."),
 (8, 44.35, 45.90, "Just vanda rojullo ammadaniki ready."),
 (9, 46.68, 48.59, "Kaani deeniki oxygen chala kavali."),
 (9, 48.93, 51.70, "Anduke raatri antha cheruvu lo machines tirugutune untayi."),
 (10, 52.25, 53.47, "Royyalu ready ayyaka?"),
 (10, 53.92, 56.42, "Ice lo pettesi, truck lo factory ki teesukeltaru."),
 (11, 56.86, 60.10, "Factory lo clean chesi, freeze chesi, box lo pack chestaru."),
 (12, 60.50, 61.71, "Aa boxes ekkadiki veltayi?"),
 (12, 62.23, 65.10, "Vizag port nunchi ship lo America ki, China ki."),
 (13, 65.56, 69.96, "Ippudu India nunchi bayata ki velle seafood lo, ekkuva dabbulu techchedi royyale."),
 (13, 70.38, 72.00, "Andulo ekkuva Andhra nunchi."),
 (14, 72.54, 76.11, "Appudu \"pichhi pani\" annavaallu... ippudu ade pani kosam vastunnaru."),
 (15, 76.54, 81.00, "So next time America lo evaraina royyalu tinte... avi mana Godavari polam nunchi vachhinavi kaavachhu."),
]
DUR = 81.93
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if w.isdigit() or not w: return 1
    return max(1, len(re.findall(r"[aeiouy]+", w)))
words, lines = [], {}
for li, s, e, text in SEG:
    ws = text.split()
    wt = [syl(w) + (0.6 if re.search(r"[,.?!…]$", w) else 0) for w in ws]
    tot = sum(wt); t = s
    for w, k in zip(ws, wt):
        d = (e - s) * k / tot
        words.append({"w": w, "line": li, "s": round(t, 3), "e": round(t + d * 0.92, 3)}); t += d
    a = lines.setdefault(li, {"i": li, "text": "", "start": s, "end": e})
    a["text"] = (a["text"] + " " + text).strip(); a["end"] = e
json.dump({"duration": DUR, "lines": [lines[i] for i in sorted(lines)]}, open("data/lines.json", "w"), indent=1)
json.dump(words, open("data/words.json", "w"), indent=1)
json.dump({"title": "Godavari Shrimp Revolution", "lines": [{"text": lines[i]["text"]} for i in sorted(lines)]}, open("script.json", "w"), indent=1)
print(len(words), "words", len(lines), "lines")
