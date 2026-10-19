import os, ssl, asyncio, json, edge_tts
async def main():
    text = open("script.txt", encoding="utf-8").read().strip()
    try:
        c = edge_tts.Communicate(text, voice="th-TH-PremwadeeNeural", rate="+8%", boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    except TypeError:
        c = edge_tts.Communicate(text, voice="th-TH-PremwadeeNeural", rate="+8%", proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open("public/voice.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"text": ch["text"], "start": round(s, 4), "end": round(s + ch["duration"] / 1e7, 4)})
    json.dump(words, open("public/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(words))
asyncio.run(main())
