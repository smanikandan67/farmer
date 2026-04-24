from kivymd.uix.screen import MDScreen
from kivymd.uix.boxlayout import MDBoxLayout
from kivymd.uix.textfield import MDTextField
from kivymd.uix.button import MDRaisedButton, MDIconButton
from kivymd.uix.label import MDLabel
from kivymd.uix.card import MDCard
from kivymd.uix.scrollview import MDScrollView
from kivy.metrics import dp
import api_client


class HomeScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        root = MDBoxLayout(orientation="vertical", padding=dp(15), spacing=dp(10))

        # Top bar
        top = MDBoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        top.add_widget(MDLabel(text="🌾 Kisan Mandi Prices", font_style="H6"))
        top.add_widget(MDIconButton(icon="logout", on_release=self.logout))
        root.add_widget(top)

        # District search
        search_row = MDBoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.district_input = MDTextField(hint_text="Enter District", size_hint_x=0.7)
        search_row.add_widget(self.district_input)
        search_row.add_widget(MDRaisedButton(text="Search", on_release=self.load_prices))
        root.add_widget(search_row)

        # Crop name search
        crop_row = MDBoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.crop_input = MDTextField(hint_text="Search Crop Name", size_hint_x=0.7)
        crop_row.add_widget(self.crop_input)
        crop_row.add_widget(MDRaisedButton(text="Find", on_release=self.search_crop))
        root.add_widget(crop_row)

        self.status = MDLabel(text="Enter district to see prices", halign="center",
                               size_hint_y=None, height=dp(30))
        root.add_widget(self.status)

        # Scrollable results
        scroll = MDScrollView()
        self.results_layout = MDBoxLayout(orientation="vertical", spacing=dp(8),
                                           size_hint_y=None, padding=dp(5))
        self.results_layout.bind(minimum_height=self.results_layout.setter("height"))
        scroll.add_widget(self.results_layout)
        root.add_widget(scroll)

        self.add_widget(root)

    def load_prices(self, *args):
        district = self.district_input.text.strip()
        if not district:
            self.status.text = "Please enter a district."
            return
        try:
            prices = api_client.get_prices_by_district(district)
            self._display(prices)
        except Exception:
            self.status.text = "Failed to load prices."

    def search_crop(self, *args):
        crop = self.crop_input.text.strip()
        if not crop:
            return
        try:
            prices = api_client.search_crop(crop)
            self._display(prices)
        except Exception:
            self.status.text = "Search failed."

    def _display(self, prices):
        self.results_layout.clear_widgets()
        if not prices:
            self.status.text = "No prices found."
            return
        self.status.text = f"{len(prices)} result(s) found"
        for p in prices:
            card = MDCard(size_hint_y=None, height=dp(110), padding=dp(10),
                          elevation=2, radius=[8])
            info = MDBoxLayout(orientation="vertical")
            info.add_widget(MDLabel(text=f"[b]{p['cropName']}[/b] — {p.get('variety', '')}",
                                    markup=True, font_style="Subtitle1"))
            info.add_widget(MDLabel(text=f"Mandi: {p['mandi']['name']}, {p['mandi']['district']}",
                                    theme_text_color="Secondary"))
            info.add_widget(MDLabel(
                text=f"Min: ₹{p['minPrice']}  Max: ₹{p['maxPrice']}  Modal: ₹{p['modalPrice']}",
                theme_text_color="Primary"))
            info.add_widget(MDLabel(text=f"Date: {p['priceDate']}",
                                    theme_text_color="Hint"))
            card.add_widget(info)
            self.results_layout.add_widget(card)

    def logout(self, *args):
        api_client.set_token(None)
        self.manager.current = "login"
