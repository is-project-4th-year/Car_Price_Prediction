import pandas as pd
from pathlib import Path


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    xlsx_path = base_dir / "KaiandKaroCars_refined.xlsx"
    df = pd.read_excel(xlsx_path)

    print("COLUMNS:")
    for col in df.columns:
        print(f"- {col} (non-null: {df[col].notna().sum()})")

    print("\nSAMPLE ROW:")
    if not df.empty:
        print(df.iloc[0].to_dict())


if __name__ == "__main__":
    main()


