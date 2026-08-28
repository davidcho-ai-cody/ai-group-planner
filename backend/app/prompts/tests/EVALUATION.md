# Schedule Prompt v1 vs v2 Evaluation

Status: Not executed against OpenAI yet.

The local development environment did not contain `OPENAI_API_KEY` or the OpenAI Python SDK when Sprint 14 Step 5 was implemented. MockProvider contract checks are not prompt-quality evidence, so no v1/v2 quality score is claimed here.

Run all five cases against the same Trip fixture and `gpt-5.5`. Record Proposal generation, operation count, summary quality, incorrect CREATE, incorrect DELETE, and JSON Schema validation for each prompt version.
