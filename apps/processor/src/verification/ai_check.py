from __future__ import annotations
from dataclasses import dataclass
from typing import Protocol
from ..mathengine.latex_in import LatexParseError, parse_latex

HAIKU_MODEL: str = "claude-haiku-5-5"
SONNET_MODEL: str = "claude-sonnet-5-5"
MAX_SONNET_SHARE: float = 0.25
HAIKU_EST_COST_USD: float = 0.00015
SONNET_EST_COST_USD: float = 0.006

@dataclass(frozen=True)
class AiRegionRequest:
    region_id: str
    image_png: bytes
    candidate_latex: str

@dataclass(frozen=True)
class AiUsageBudget:
    credits_remaining: int
    monthly_credits_total: int
    sonnet_used_this_month: int
    daily_global_spend_usd: float
    max_daily_spend_usd: float

@dataclass(frozen=True)
class AiCheckResult:
    region_id: str
    ok: bool
    model_used: str | None
    mathir_doc: dict | None
    latex: str | None
    credits_charged: int
    sonnet_used: int
    cost_usd: float
    reason: str | None = None

class AiClient(Protocol):
    def repair_latex(self, model: str, image_png: bytes, candidate_latex: str) -> str:
        ...

def check_hard_region(req: AiRegionRequest, budget: AiUsageBudget, client: AiClient) -> AiCheckResult:
    if budget.credits_remaining < 1:
        return AiCheckResult(req.region_id, False, None, None, None, 0, 0, 0.0, "no_credits")
    
    if budget.daily_global_spend_usd >= budget.max_daily_spend_usd:
        return AiCheckResult(req.region_id, False, None, None, None, 0, 0, 0.0, "daily_spend_cap")
    
    try:
        out = client.repair_latex(HAIKU_MODEL, req.image_png, req.candidate_latex)
        doc = parse_latex(out)
        return AiCheckResult(req.region_id, True, HAIKU_MODEL, doc, out, 1, 0, HAIKU_EST_COST_USD)
    except (Exception, LatexParseError):
        sonnet_cap = max(0, int(budget.monthly_credits_total * MAX_SONNET_SHARE))
        
        if budget.sonnet_used_this_month >= sonnet_cap:
            return AiCheckResult(req.region_id, False, HAIKU_MODEL, None, None, 0, 0, HAIKU_EST_COST_USD, "sonnet_cap_reached")
        
        try:
            out = client.repair_latex(SONNET_MODEL, req.image_png, req.candidate_latex)
            doc = parse_latex(out)
            return AiCheckResult(req.region_id, True, SONNET_MODEL, doc, out, 1, 1, HAIKU_EST_COST_USD + SONNET_EST_COST_USD)
        except (Exception, LatexParseError):
            return AiCheckResult(req.region_id, False, SONNET_MODEL, None, None, 0, 1, HAIKU_EST_COST_USD + SONNET_EST_COST_USD, "parse_failed")
