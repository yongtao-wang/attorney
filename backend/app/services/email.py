"""Email service for contacting lawyers."""

from typing import Optional

from app.config import settings


class EmailService:
    """Send consultation emails to lawyers. Supports SMTP / SendGrid / Resend."""

    async def send_consultation_email(
        self,
        lawyer_email: str,
        lawyer_name: str,
        case_summary: str,
        user_name: str,
        user_email: str,
        user_phone: Optional[str] = None,
        language: str = "zh",
    ) -> bool:
        """Send a consultation email to a lawyer.

        Returns True if email was sent successfully.
        """
        subject = self._get_subject(language)
        body = self._build_body(
            lawyer_name=lawyer_name,
            case_summary=case_summary,
            user_name=user_name,
            user_email=user_email,
            user_phone=user_phone,
            language=language,
        )

        if settings.email_provider == "smtp":
            return await self._send_smtp(lawyer_email, subject, body)
        elif settings.email_provider == "sendgrid":
            return await self._send_sendgrid(lawyer_email, subject, body)
        else:
            # TODO: Add more providers
            return False

    def _get_subject(self, language: str) -> str:
        if language == "zh":
            return "【Attorney】您有一条新的法律咨询请求"
        return "[Attorney] New Legal Consultation Request"

    def _build_body(
        self,
        lawyer_name: str,
        case_summary: str,
        user_name: str,
        user_email: str,
        user_phone: Optional[str],
        language: str,
    ) -> str:
        if language == "zh":
            body = f"""尊敬的 {lawyer_name} 律师，

您好！通过 Attorney 平台，有一位用户希望就以下法律问题与您取得联系：

【案情摘要】
{case_summary}

【用户联系方式】
姓名：{user_name}
邮箱：{user_email}
"""
            if user_phone:
                body += f"电话：{user_phone}\n"
            body += """
请您在方便时与用户取得联系。

此致
Attorney 平台
"""
        else:
            body = f"""Dear {lawyer_name},

A user on the Attorney platform would like to consult with you regarding the following legal matter:

[Case Summary]
{case_summary}

[Contact Information]
Name: {user_name}
Email: {user_email}
"""
            if user_phone:
                body += f"Phone: {user_phone}\n"
            body += """
Please reach out to the user at your earliest convenience.

Best regards,
Attorney Platform
"""
        return body

    async def _send_smtp(self, to_email: str, subject: str, body: str) -> bool:
        """Send email via SMTP."""
        try:
            import smtplib
            from email.mime.text import MIMEText
            from email.mime.multipart import MIMEMultipart

            msg = MIMEMultipart()
            msg["From"] = settings.smtp_user
            msg["To"] = to_email
            msg["Subject"] = subject
            msg.attach(MIMEText(body, "plain", "utf-8"))

            with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
                server.starttls()
                server.login(settings.smtp_user, settings.smtp_password)
                server.send_message(msg)
            return True
        except Exception:
            return False

    async def _send_sendgrid(self, to_email: str, subject: str, body: str) -> bool:
        """Send email via SendGrid API."""
        try:
            import httpx

            response = await httpx.AsyncClient().post(
                "https://api.sendgrid.com/v3/mail/send",
                headers={
                    "Authorization": f"Bearer {settings.sendgrid_api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "personalizations": [{"to": [{"email": to_email}]}],
                    "from": {"email": settings.smtp_user},
                    "subject": subject,
                    "content": [{"type": "text/plain", "value": body}],
                },
            )
            return response.status_code == 202
        except Exception:
            return False
