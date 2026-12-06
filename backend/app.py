
import os
import io
import re
import torch
import soundfile as sf
import numpy as np

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from transformers import (
    AutoTokenizer,
    ParlerTTSForConditionalGeneration
)
from fastapi.responses import StreamingResponse

MODEL_ID = "ai4bharat/indic-parler-tts"

app = FastAPI(title="VOXORA AI Voice Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

model = None
description_tokenizer = None
prompt_tokenizer = None

VOICES = {
    "M01": ("male", "A young adult male speaker with a clear, confident and energetic voice."),
    "M02": ("male", "A deep adult male speaker with a dark, powerful and calm voice."),
    "M03": ("male", "A mature male storyteller with a warm and expressive voice."),
    "M04": ("male", "An elderly male speaker with a gentle, wise storytelling voice."),
    "M05": ("male", "A young male anime hero with an energetic and determined voice."),
    "M06": ("male", "A serious male narrator with a suspenseful cinematic voice."),
    "M07": ("male", "A soft-spoken adult male with a relaxed natural voice."),
    "M08": ("male", "An emotional male speaker with expressive delivery."),
    "M09": ("male", "A mysterious male narrator with a low, dramatic voice."),
    "M10": ("male", "A powerful male speaker with an intense action voice."),
    "M11": ("male", "A friendly young male speaker with a bright voice."),
    "M12": ("male", "A professional male narrator with clear pronunciation."),
    "F01": ("female", "A young adult female speaker with a clear natural voice."),
    "F02": ("female", "A soft female storyteller with a warm gentle voice."),
    "F03": ("female", "A mature female narrator with a confident voice."),
    "F04": ("female", "An emotional female speaker with expressive delivery."),
    "F05": ("female", "A young anime heroine with an energetic voice."),
    "F06": ("female", "A mysterious female narrator with a calm dramatic voice."),
    "F07": ("female", "A sweet female storyteller with a soothing voice."),
    "F08": ("female", "A powerful female speaker with a strong clear voice."),
}


class GenerateRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1200)
    voice_id: str = "M01"
    language: str = "hi"


def load_model():
    global model, description_tokenizer, prompt_tokenizer

    if model is not None:
        return

    device = "cuda" if torch.cuda.is_available() else "cpu"

    model = ParlerTTSForConditionalGeneration.from_pretrained(
        MODEL_ID,
        low_cpu_mem_usage=True
    ).to(device)

    description_tokenizer = AutoTokenizer.from_pretrained(
        MODEL_ID,
        subfolder="description_tokenizer"
    )

    prompt_tokenizer = AutoTokenizer.from_pretrained(
        MODEL_ID,
        subfolder="prompt_tokenizer"
    )


@app.get("/")
def home():
    return {
        "app": "VOXORA AI",
        "status": "online",
        "engine": MODEL_ID
    }


@app.get("/voices")
def get_voices():
    return [
        {
            "id": voice_id,
            "gender": details[0],
            "description": details[1]
        }
        for voice_id, details in VOICES.items()
    ]


@app.get("/health")
def health():
    return {
        "status": "ready" if model is not None else "model_not_loaded"
    }


@app.post("/generate")
def generate_audio(request: GenerateRequest):
    if request.voice_id not in VOICES:
        raise HTTPException(400, "Invalid voice selection")

    if request.language not in ["hi", "en"]:
        raise HTTPException(400, "Language must be hi or en")

    try:
        load_model()

        gender, voice_description = VOICES[request.voice_id]

        language_name = (
            "Hindi" if request.language == "hi" else "English"
        )

        description = (
            f"{voice_description} "
            f"The speaker speaks {language_name}. "
            "The recording is clear, natural and expressive."
        )

        description_inputs = description_tokenizer(
            description,
            return_tensors="pt"
        )

        prompt_inputs = prompt_tokenizer(
            request.text.strip(),
            return_tensors="pt"
        )

        device = next(model.parameters()).device

        description_inputs = {
            key: value.to(device)
            for key, value in description_inputs.items()
        }

        prompt_inputs = {
            key: value.to(device)
            for key, value in prompt_inputs.items()
        }

        with torch.inference_mode():
            output = model.generate(
                input_ids=description_inputs["input_ids"],
                attention_mask=description_inputs.get("attention_mask"),
                prompt_input_ids=prompt_inputs["input_ids"],
                prompt_attention_mask=prompt_inputs.get("attention_mask")
            )

        audio = output.cpu().numpy().squeeze()
        sample_rate = model.config.sampling_rate

        buffer = io.BytesIO()
        sf.write(buffer, audio, sample_rate, format="WAV")
        buffer.seek(0)

        return StreamingResponse(
            buffer,
            media_type="audio/wav",
            headers={
                "Content-Disposition": 'inline; filename="voxora-audio.wav"'
            }
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Voice generation failed: {str(error)[:300]}"
      )
      
