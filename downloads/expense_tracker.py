#!/usr/bin/env python3
"""
Expense Tracker CLI — Harpreet Singh
A command-line tool that saves expense entries to a CSV file and calculates
totals by category using Python dictionaries.

Usage:
  python3 expense_tracker.py add 250 Food "Lunch"
  python3 expense_tracker.py list
  python3 expense_tracker.py summary
"""
import argparse
import csv
import os
import sys
from datetime import date

DATA_FILE = os.environ.get("EXPENSE_FILE", "expenses.csv")
FIELDS = ["date", "category", "amount", "note"]


def load_entries(path=DATA_FILE):
    if not os.path.exists(path):
        return []
    with open(path, newline="", encoding="utf-8") as f:
        rows = []
        for row in csv.DictReader(f):
            try:
                row["amount"] = float(row["amount"])
                rows.append(row)
            except (KeyError, ValueError):
                # Skip malformed rows rather than crashing the summary
                continue
        return rows


def save_entry(category, amount, note, entry_date=None, path=DATA_FILE):
    if amount <= 0:
        raise ValueError("Amount must be greater than zero.")
    category = category.strip().title()
    if not category:
        raise ValueError("Category cannot be empty.")
    entry_date = entry_date or date.today().isoformat()
    file_exists = os.path.exists(path)
    with open(path, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        if not file_exists:
            writer.writeheader()
        writer.writerow({"date": entry_date, "category": category, "amount": f"{amount:.2f}", "note": note})


def totals_by_category(entries):
    """Aggregate totals and counts by category using Python dictionaries."""
    totals = {}
    counts = {}
    for entry in entries:
        cat = entry["category"]
        totals[cat] = totals.get(cat, 0.0) + entry["amount"]
        counts[cat] = counts.get(cat, 0) + 1
    return totals, counts


def print_summary(entries):
    if not entries:
        print("No expenses recorded yet.")
        return
    totals, counts = totals_by_category(entries)
    grand_total = sum(totals.values())
    print("\nExpense Summary by Category")
    print("-" * 52)
    print(f"{'Category':<18}{'Count':>6}{'Total (Rs.)':>14}{'Share':>12}")
    print("-" * 52)
    for cat in sorted(totals, key=totals.get, reverse=True):
        share = (totals[cat] / grand_total * 100) if grand_total else 0
        print(f"{cat:<18}{counts[cat]:>6}{totals[cat]:>14,.2f}{share:>11.1f}%")
    print("-" * 52)
    print(f"{'TOTAL':<18}{len(entries):>6}{grand_total:>14,.2f}{100.0:>11.1f}%\n")


def main():
    parser = argparse.ArgumentParser(description="Expense tracker with category totals.")
    sub = parser.add_subparsers(dest="command", required=True)

    add_p = sub.add_parser("add", help="Add a new expense")
    add_p.add_argument("amount", type=float)
    add_p.add_argument("category")
    add_p.add_argument("note", nargs="?", default="")
    add_p.add_argument("--date", dest="entry_date", help="YYYY-MM-DD (defaults to today)")

    sub.add_parser("list", help="List all saved expenses")
    sub.add_parser("summary", help="Show totals by category")

    args = parser.parse_args()
    try:
        if args.command == "add":
            save_entry(args.category, args.amount, args.note, args.entry_date)
            print(f"Saved: Rs. {args.amount:.2f} under {args.category.strip().title()}")
        elif args.command == "list":
            entries = load_entries()
            for e in entries:
                print(f"{e['date']}  {e['category']:<14} Rs. {e['amount']:>9,.2f}  {e['note']}")
            if not entries:
                print("No expenses recorded yet.")
        elif args.command == "summary":
            print_summary(load_entries())
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
