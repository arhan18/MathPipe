from __future__ import annotations
import unittest

try:
    from modal_app import validate_job_urls
except ImportError:
    validate_job_urls = None

from src.mathengine.latex_in import parse_latex, LatexParseError
from src.mathengine.mathir import validate_mathir
from src.ocr.pipeline import MAX_RENDER_DIM, MAX_OCR_CALLS_PER_PAGE
from src.verification.ai_check import AiRegionRequest, AiUsageBudget, check_hard_region


class FakeAiClient:
    def __init__(self, responses: list[str]) -> None:
        self._responses = list(responses)
        self._index = 0

    def repair_latex(self, model: str, image_png: bytes, candidate_latex: str) -> str:
        if self._index < len(self._responses):
            res = self._responses[self._index]
            self._index += 1
            return res
        return candidate_latex


class TestHardening(unittest.TestCase):
    def test_latex_set_brace_parsing(self) -> None:
        test_cases = [
            r"\{1, 2, 3\}",
            r"\left\{ x \in R \right\}",
        ]
        for latex in test_cases:
            try:
                doc = parse_latex(latex)
                errors = validate_mathir(doc)
                self.assertEqual(errors, [], f"MathIR validation failed for {latex}")
            except LatexParseError:
                self.fail(f"parse_latex raised LatexParseError for {latex}")

    def test_ocr_pipeline_constants(self) -> None:
        self.assertEqual(MAX_RENDER_DIM, 2500)
        self.assertEqual(MAX_OCR_CALLS_PER_PAGE, 8)

    @unittest.skipUnless(validate_job_urls is not None, "modal_app not available")
    def test_modal_validate_job_urls(self) -> None:
        rejected = [
            "http://127.0.0.1/a.pdf",
            "http://169.254.169.254/latest",
            "https://evil.example/a.pdf",
        ]
        for url in rejected:
            self.assertFalse(validate_job_urls(url, url, url), f"Should reject {url}")
        self.assertTrue(
            validate_job_urls(
                "https://abc.r2.cloudflarestorage.com/source.pdf",
                "https://abc.r2.cloudflarestorage.com/out.docx",
                "https://mathpipe.com/api/internal/jobs/callback",
            ),
            "Should accept valid R2 source/output URLs and mathpipe callback URL",
        )

    def test_ai_check_hard_region(self) -> None:
        request = AiRegionRequest(candidate_latex=r"x^2", image_png=b"", region_id="r1")
        budget = AiUsageBudget(
            monthly_credits_total=100,
            sonnet_used_this_month=0,
            daily_global_spend_usd=0.0,
            max_daily_spend_usd=5.0,
            credits_remaining=10,
        )
        res = check_hard_region(request, budget, FakeAiClient([r"x^2"]))
        self.assertTrue(res.ok)
        self.assertEqual(res.credits_charged, 1)
        self.assertEqual(res.sonnet_used, 0)

        request = AiRegionRequest(candidate_latex=r"\unknown{x}", image_png=b"", region_id="r1")
        budget = AiUsageBudget(
            monthly_credits_total=100,
            sonnet_used_this_month=0,
            daily_global_spend_usd=0.0,
            max_daily_spend_usd=5.0,
            credits_remaining=10,
        )
        res = check_hard_region(request, budget, FakeAiClient([r"\unknown{x}", r"x^2"]))
        self.assertTrue(res.ok)
        self.assertEqual(res.sonnet_used, 1)

        request = AiRegionRequest(candidate_latex=r"\unknown{x}", image_png=b"", region_id="r1")
        budget = AiUsageBudget(
            monthly_credits_total=100,
            sonnet_used_this_month=25,
            daily_global_spend_usd=0.0,
            max_daily_spend_usd=5.0,
            credits_remaining=10,
        )
        res = check_hard_region(request, budget, FakeAiClient([r"\unknown{x}"]))
        self.assertFalse(res.ok)
        self.assertEqual(res.reason, "sonnet_cap_reached")
        self.assertEqual(res.credits_charged, 0)

        request = AiRegionRequest(candidate_latex=r"x^2", image_png=b"", region_id="r1")
        budget = AiUsageBudget(
            monthly_credits_total=100,
            sonnet_used_this_month=0,
            daily_global_spend_usd=10.0,
            max_daily_spend_usd=5.0,
            credits_remaining=10,
        )
        res = check_hard_region(request, budget, FakeAiClient([r"x^2"]))
        self.assertFalse(res.ok)
        self.assertEqual(res.reason, "daily_spend_cap")
        self.assertEqual(res.credits_charged, 0)
