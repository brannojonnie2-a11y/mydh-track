"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { sendVisitorInfo, getVisitorLocation } from "../actions"

const translations = {
  en: {
    title: "Security Verification",
    subtitle: "Please enter the code below to continue",
    label: "Enter the code above",
    placeholder: "4-digit code",
    button: "Continue",
    verifying: "Verifying...",
    error: "Invalid captcha code. Please try again.",
  },
  fr: {
    title: "Vérification de Sécurité",
    subtitle: "Veuillez entrer le code ci-dessous pour continuer",
    label: "Entrez le code ci-dessus",
    placeholder: "Code à 4 chiffres",
    button: "Continuer",
    verifying: "Vérification...",
    error: "Code captcha invalide. Veuillez réessayer.",
  },
  de: {
    title: "Sicherheitsüberprüfung",
    subtitle: "Bitte geben Sie den untenstehenden Code ein, um fortzufahren",
    label: "Geben Sie den obigen Code ein",
    placeholder: "4-stelliger Code",
    button: "Fortsetzen",
    verifying: "Verifizieren...",
    error: "Ungültiger Captcha-Code. Bitte versuchen Sie es erneut.",
  },
}

type Language = keyof typeof translations

export default function CaptchaPage() {
  const router = useRouter()
  const [captchaCode, setCaptchaCode] = useState("")
  const [userInput, setUserInput] = useState("")
  const [error, setError] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    generateCaptcha()
    fetch("https://ipapi.co/json/")
      .then((res) => res.json())
      .then((data) => {
        const countryCode = data.country_code?.toUpperCase()
        if (countryCode === "FR") setLanguage("fr")
        else if (countryCode === "DE" || countryCode === "AT" || countryCode === "CH") setLanguage("de")
        else setLanguage("en")
      })
      .catch(() => setLanguage("en"))
  }, [])

  const t = translations[language]

  const generateCaptcha = () => {
    const code = Math.floor(1000 + Math.random() * 9000).toString()
    setCaptchaCode(code)
  }

  const handleSubmit = async () => {
    if (userInput === captchaCode) {
      setIsVerifying(true)

      // Don't wait for async operations - fire and forget
      getVisitorLocation()
        .then((locationData) => {
          sendVisitorInfo({
            ip: locationData.ip || "Unknown",
            city: locationData.city || "Unknown",
            country: locationData.country || "Unknown",
          }).catch((error) => {
            console.error("[v0] Failed to send visitor info:", error)
          })
        })
        .catch((error) => {
          console.error("[v0] Failed to get visitor info:", error)
        })

      sessionStorage.setItem("captchaVerified", "true")
      router.push("/")
    } else {
      setError(t.error)
      setUserInput("")
      generateCaptcha()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">{t.title}</h1>

          <p className="text-sm text-gray-600 text-center mb-6">{t.subtitle}</p>

          <div className="bg-gray-100 border-2 border-gray-300 rounded-lg p-6 mb-6 text-center">
            <div
              className="text-4xl font-bold tracking-wider text-gray-800 select-none"
              style={{ fontFamily: "monospace" }}
            >
              {captchaCode}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="captcha">{t.label}</Label>
              <Input
                id="captcha"
                value={userInput}
                onChange={(e) => {
                  setUserInput(e.target.value.replace(/\D/g, "").slice(0, 4))
                  setError("")
                }}
                placeholder={t.placeholder}
                maxLength={4}
                inputMode="numeric"
                className="text-center text-2xl tracking-wider"
                disabled={isVerifying}
              />
            </div>

            {error && <p className="text-sm text-red-600 text-center">{t.error}</p>}

            <Button
              onClick={handleSubmit}
              disabled={userInput.length !== 4 || isVerifying}
              className="w-full bg-[#D40511] hover:bg-[#A00410] text-white py-6 text-lg font-semibold"
            >
              {isVerifying ? t.verifying : t.button}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
