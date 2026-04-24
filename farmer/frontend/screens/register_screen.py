from kivymd.uix.screen import MDScreen
from kivymd.uix.boxlayout import MDBoxLayout
from kivymd.uix.textfield import MDTextField
from kivymd.uix.button import MDRaisedButton
from kivymd.uix.label import MDLabel
from kivy.metrics import dp
import api_client


class RegisterScreen(MDScreen):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        layout = MDBoxLayout(orientation="vertical", padding=dp(30), spacing=dp(15))

        layout.add_widget(MDLabel(text="Create Account", halign="center",
                                  font_style="H5", size_hint_y=None, height=dp(50)))

        self.name = MDTextField(hint_text="Full Name")
        self.phone = MDTextField(hint_text="Phone Number", input_filter="int")
        self.district = MDTextField(hint_text="District")
        self.password = MDTextField(hint_text="Password", password=True)
        self.status = MDLabel(text="", halign="center", theme_text_color="Error")

        for w in [self.name, self.phone, self.district, self.password, self.status]:
            layout.add_widget(w)

        layout.add_widget(MDRaisedButton(text="Register", on_release=self.do_register,
                                         size_hint_x=1))
        layout.add_widget(MDRaisedButton(text="Back to Login", on_release=self.go_login,
                                         size_hint_x=1, md_bg_color=(0.5, 0.5, 0.5, 1)))
        self.add_widget(layout)

    def do_register(self, *args):
        try:
            api_client.register(self.name.text, self.phone.text,
                                 self.password.text, self.district.text)
            self.manager.current = "home"
        except Exception:
            self.status.text = "Registration failed. Try again."

    def go_login(self, *args):
        self.manager.current = "login"
