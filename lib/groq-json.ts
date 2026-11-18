/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

/**
 * Helper for extracting clean JSON from Groq chat completion responses.
 *
 * openai/gpt-oss-120b (and other Groq reasoning models) sometimes leak
 * their internal reasoning/thinking text into `message.content` even when
 * `include_reasoning: false` is set, and `response_format: json_schema` is
 * unreliable on these models (see Groq community forum reports). So instead
 * of assuming the whole response body is JSON, we pull out the first
 * top-level {...} block before parsing.
 */
export function extractJson<T = unknown>(raw: string): T | null {
  if (!raw) return null;

  // Strip markdown code fences first, in case the model wraps the JSON
  const withoutFences = raw.replace(/```json|```/g, "").trim();

  // Try a direct parse first (fast path — most responses are already clean)
  try {
    return JSON.parse(withoutFences) as T;
  } catch {
    // fall through to regex extraction
  }

  // Find the first { ... } block, matching balanced braces, in case there's
  // reasoning/preamble text before or after the JSON object
  const start = withoutFences.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  for (let i = start; i < withoutFences.length; i++) {
    if (withoutFences[i] === "{") depth++;
    if (withoutFences[i] === "}") depth--;
    if (depth === 0) {
      const candidate = withoutFences.slice(start, i + 1);
      try {
        return JSON.parse(candidate) as T;
      } catch {
        return null;
      }
    }
  }

  return null;
}
