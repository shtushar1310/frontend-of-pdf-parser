const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, "");
export const SUMMARY_PROMPT = "Summarize this document in 5 bullet points:";

export function createQuestionPrompt(question) {
  return `Answer the question using only the provided PDF. If the answer is not in the document, say that clearly. Question: ${question}`;
}

async function getErrorMessage(response) {
  const fallbackMessage = `Request failed with status ${response.status}.`;
  const rawBody = await response.text();

  if (!rawBody.trim()) {
    return fallbackMessage;
  }

  try {
    const data = JSON.parse(rawBody);

    if (typeof data?.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      return data.detail
        .map((item) => item?.msg || item?.message || JSON.stringify(item))
        .join(", ");
    }
  } catch {
    return rawBody.trim();
  }

  return rawBody.trim() || fallbackMessage;
}

export async function checkBackend(signal) {
  const response = await fetch(`${API_BASE_URL}/`, {
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

export async function analyzePdf({ file, prompt, signal }) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/analyze?prompt=${encodeURIComponent(prompt)}`, {
    method: "POST",
    body: formData,
    signal,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}
