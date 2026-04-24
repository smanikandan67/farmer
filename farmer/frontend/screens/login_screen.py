from kivymd.uix.screen import MDScreen
from kivymd.uix.boxlayout import MDBoxLayout
from kivymd.uix.textfield import MDTextField
from kivymd.uix.button import MDRaisedButton
from kivymd.uix.label import MDLabel
from kivy.metrics import dp
import api_client


class LoginScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        layout = MDBoxLayout(orientation="vertical", padding=dp(30), spacing=dp(15))

        layout.add_widget(MDLabel(text="🌾 Kisan Mandi", halign="center",
                                  font_style="H4", size_hint_y=None, height=dp(60)))

        self.phone = MDTextField(hint_text="Phone Number", input_filter="int")
        self.password = MDTextField(hint_text="Password", password=True)
        self.status = MDLabel(text="", halign="center", theme_text_color="Error")

        layout.add_widget(self.phone)
        layout.add_widget(self.password)
        layout.add_widget(self.status)
        layout.add_widget(MDRaisedButton(text="Login", on_release=self.do_login,
                                         size_hint_x=1))
        layout.add_widget(MDRaisedButton(text="Register", on_release=self.go_register,
                                         size_hint_x=1, md_bg_color=(0.2, 0.6, 0.2, 1)))
        self.add_widget(layout)

    def do_login(self, *args):
        try:
            api_client.login(self.phone.text, self.password.text)
            self.manager.current = "home"
        except Exception as e:
            self.status.text = "Login failed. Check credentials."

    def go_register(self, *args):
        self.manager.current = "register"
