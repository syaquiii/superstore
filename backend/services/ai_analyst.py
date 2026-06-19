"""
ai_analyst.py — Gemini-powered business insight engine.
Integrates Google's Gemini 1.5 Flash to provide dynamic, data-aware business recommendations.
Uses structured statistical context from data_processor.py as the knowledge base.
"""
import os
import google.generativeai as genai
from dotenv import load_dotenv
import pandas as pd
from services.data_processor import get_df, get_ai_context

# Load environment variables
load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    print(f"Gemini configured with key: {api_key[:5]}...{api_key[-5:]}")
else:
    print("WARNING: GEMINI_API_KEY not found in environment. AI features will be limited.")

MODEL_NAME = "gemini-flash-latest"


class DiscountAnalyst:
    """Generates business insights using Gemini AI and statistical data."""

    def __init__(self):
        self._context = None
        try:
            self.model = genai.GenerativeModel(MODEL_NAME)
        except Exception as e:
            print(f"Error initializing Gemini model: {e}")
            self.model = None

    def _get_context(self) -> dict:
        if self._context is None:
            self._context = get_ai_context()
        return self._context

    def refresh(self):
        """Refresh cached context (call after data reload)."""
        self._context = None

    # ──────────────────────────────────────
    # PUBLIC: Get 4 quick insights
    # ──────────────────────────────────────
    def get_quick_insights(self) -> list[dict]:
        """
        Returns 4 quick insight cards. 
        We use Gemini to generate these summaries dynamically based on current data.
        """
        ctx = self._get_context()
        
        # For performance, we return the themes directly without making sequential API calls on page load.
        themes = [
            {"id": 1, "title": "Over-Discounting Alert", "q": "Kategori mana yang rugi karena diskon berlebihan?"},
            {"id": 2, "title": "Optimal Discount Range", "q": "Berapa diskon optimal per kategori?"},
            {"id": 3, "title": "Seasonal Patterns", "q": "Kapan waktu terbaik dan terburuk untuk profit?"},
            {"id": 4, "title": "Action Plan", "q": "Apa rekomendasi strategis untuk meningkatkan profit?"},
        ]
        
        insights = []
        for theme in themes:
            insights.append({
                "id": theme["id"],
                "title": theme["title"],
                "question": theme["q"],
                "insight": "Klik untuk mendapatkan analisis AI terkait pertanyaan ini."
            })
            
        return insights

    # ──────────────────────────────────────
    # PUBLIC: Answer a user question
    # ──────────────────────────────────────
    def analyze(self, question: str, short: bool = False) -> str:
        """
        Send the user question along with statistical context to Gemini.
        """
        if not self.model:
            return "Gemini AI is not configured. Please check your API key."

        ctx = self._get_context()
        
        # System Prompt / Context Injection
        prompt = f"""
        You are a Senior Business Intelligence Analyst for a retail company (Superstore).
        You are analyzing a dataset with {ctx['total_rows']} orders from {ctx['date_range']}.
        
        Current KPI Summary:
        - Total Revenue: ${ctx['summary']['total_revenue']:,.2f}
        - Total Profit: ${ctx['summary']['total_profit']:,.2f}
        - Overall Margin: {ctx['summary']['overall_margin']}%
        - Avg Discount: {ctx['summary']['avg_discount']}%
        
        Detailed Statistics for Context:
        - Correlations (Discount vs Profit): {ctx['correlations']} (Negative means more discount = less profit)
        - Negative Margin Sub-Categories: {ctx['negative_margin_subcategories']}
        - Best Month: {ctx['best_month']}
        - Worst Month: {ctx['worst_month']}
        - Available Categories: {ctx['categories']}
        
        User Question: "{question}"
        
        Instructions:
        1. Answer in Bahasa Indonesia (as the user is likely Indonesian).
        2. Be data-driven. Refer to the specific numbers provided above.
        3. Use Markdown for formatting (bold, lists).
        4. {'Keep it brief and concise (max 2-3 sentences).' if short else 'Provide a detailed analysis and specific recommendations.'}
        5. If the question is not about the data, politely redirect to the business context.
        6. Do not mention that you are an AI or that you were given this context. Speak as if you have been analyzing this dashboard.
        """

        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini API Error: {e}")
            return f"Maaf, terjadi kesalahan saat menghubungi AI: {str(e)}"

    @staticmethod
    def _month_name(m: int) -> str:
        names = {
            1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "Mei", 6: "Jun",
            7: "Jul", 8: "Agu", 9: "Sep", 10: "Okt", 11: "Nov", 12: "Des"
        }
        return names.get(m, str(m))


# Singleton instance
analyst = DiscountAnalyst()
