"""Interactive customer refund decision tool for Chai Corner Café.

Source of truth: Cafe refund SOP.pdf (see also AGENT.md in this directory).
Run with: python refund.py
"""

import sys
from dataclasses import dataclass
from datetime import date, datetime


def _configure_console() -> None:
    """Ensure the ₹ symbol prints without crashing on Windows consoles."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8", errors="replace")
            except (OSError, ValueError):
                pass


_configure_console()

MANAGER_THRESHOLD = 500
MAX_DAYS_SINCE_PURCHASE = 7


@dataclass(frozen=True)
class RefundResult:
    decision: str
    reason: str
    rules: dict[str, bool]
    refund_method: str


def decide_refund(
    purchase_date: date,
    has_bill: bool,
    any_opened: bool,
    amount: float,
    payment_method: str,
    today: date | None = None,
) -> RefundResult:
    """Apply the SOP rules in order and return the decision."""
    if today is None:
        today = date.today()

    days_elapsed = (today - purchase_date).days
    rules = {
        "1. Within 7 days of purchase": 0 <= days_elapsed <= MAX_DAYS_SINCE_PURCHASE,
        "2. Bill shown": has_bill,
        "3. Nothing opened": not any_opened,
        "4. Above ₹500 needs manager": amount > MANAGER_THRESHOLD,
    }

    failures = [name for name, passed in rules.items() if name.startswith(("1.", "2.", "3.")) and not passed]
    if failures:
        return RefundResult(
            decision="Reject",
            reason="Failed rule(s): " + "; ".join(failures) + ".",
            rules=rules,
            refund_method=payment_method,
        )

    if rules["4. Above ₹500 needs manager"]:
        return RefundResult(
            decision="Ask manager",
            reason=f"Rules 1-3 pass, but ₹{amount:,.2f} is above ₹{MANAGER_THRESHOLD} (rule 4). Escalate for manager approval; do not commit to a payout.",
            rules=rules,
            refund_method=payment_method,
        )

    return RefundResult(
        decision="Approve",
        reason="Rules 1-3 pass and the amount is not above ₹500 (rule 4).",
        rules=rules,
        refund_method=payment_method,
    )


def ask_question(prompt: str, parse, error: str):
    """Ask until the user gives a valid answer."""
    while True:
        try:
            raw = input(prompt).strip()
        except (EOFError, KeyboardInterrupt):
            print("\nExited.")
            raise SystemExit(0)
        try:
            return parse(raw)
        except ValueError:
            print(error)


def parse_date(raw: str) -> date:
    try:
        value = datetime.strptime(raw, "%Y-%m-%d").date()
    except ValueError as exc:
        raise ValueError("Use YYYY-MM-DD (e.g. 2026-12-20).") from exc
    if value > date.today():
        raise ValueError("Purchase date cannot be in the future.")
    return value


def parse_yes_no(raw: str) -> bool:
    lowered = raw.strip().lower()
    if lowered in ("y", "yes"):
        return True
    if lowered in ("n", "no"):
        return False
    raise ValueError("Answer yes or no.")


def parse_amount(raw: str) -> float:
    try:
        value = float(raw)
    except ValueError as exc:
        raise ValueError("Enter a number, e.g. 350 or 750.50.") from exc
    if value < 0:
        raise ValueError("Amount cannot be negative.")
    return value


def parse_payment_method(raw: str) -> str:
    lowered = raw.strip().lower()
    if lowered in ("cash", "upi"):
        return lowered
    raise ValueError("Answer cash or UPI.")


def print_result(result: RefundResult) -> None:
    print("\n" + "=" * 48)
    print("Chai Corner Café — Refund Decision")
    print("=" * 48)
    print(f"Decision: {result.decision}")
    print(f"Reason:   {result.reason}")
    print("\nRules checked:")
    for rule, passed in result.rules.items():
        if rule.startswith("4."):
            status = "TRIGGERED" if passed else "NOT NEEDED"
        else:
            status = "PASS" if passed else "FAIL"
        print(f"  [{status}] {rule}")
    if result.decision == "Reject":
        print("\nRefund method: N/A (request rejected)")
    else:
        print(f"\nRefund method: {result.refund_method} (same as original payment)")
    print("=" * 48)


def main() -> None:
    print("Chai Corner Café — Customer Refund Check")
    print("Answer each question one by one.\n")

    purchase_date = ask_question("1. Purchase date (YYYY-MM-DD): ", parse_date, "Invalid date.")
    has_bill = ask_question("2. Did the customer show the bill? (yes/no): ", parse_yes_no, "Invalid answer.")
    any_opened = ask_question("3. Has any food or drink been opened? (yes/no): ", parse_yes_no, "Invalid answer.")
    amount = ask_question("4. Refund amount (₹): ", parse_amount, "Invalid amount.")
    payment_method = ask_question("5. Original payment method (cash/UPI): ", parse_payment_method, "Invalid method.")

    result = decide_refund(purchase_date, has_bill, any_opened, amount, payment_method)
    print_result(result)


if __name__ == "__main__":
    main()
