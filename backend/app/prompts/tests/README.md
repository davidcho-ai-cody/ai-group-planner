# Schedule Prompt Test Cases

These files are manual regression cases for the active Schedule prompt.

For each case:

1. Open the development-only `/playground` page.
2. Select a Trip with representative Schedule data.
3. Paste the user request from the case.
4. Run once with Mock for UI verification and once with OpenAI for prompt evaluation.
5. Compare the parsed operations with the expected behavior.

Test cases never execute a Proposal or modify the database.
