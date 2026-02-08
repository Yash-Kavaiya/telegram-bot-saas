import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, FileText, BarChart3, Zap, Shield, Globe } from "lucide-react";
import { SiTelegram } from "react-icons/si";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg tracking-tight">BotForge</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground transition-colors" data-testid="link-features">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground transition-colors" data-testid="link-how-it-works">How It Works</a>
          </div>
          <a href="/api/login" data-testid="button-login">
            <Button>Get Started</Button>
          </a>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                <SiTelegram className="h-4 w-4" />
                <span>Powered by AI</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
                Build Smart
                <span className="text-primary"> Telegram Bots</span> in Minutes
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                Upload your documents and let AI create intelligent Telegram bot assistants that answer questions based on your content. No coding required.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a href="/api/login" data-testid="button-hero-cta">
                  <Button size="lg">
                    <Zap className="h-4 w-4 mr-2" />
                    Start Building Free
                  </Button>
                </a>
                <a href="#how-it-works" data-testid="link-learn-more">
                  <Button variant="outline" size="lg">Learn More</Button>
                </a>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Free to start</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="h-4 w-4 text-primary" />
                  <span>No credit card</span>
                </div>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/5 rounded-2xl" />
              <Card className="relative overflow-visible">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <SiTelegram className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Support Bot</p>
                      <p className="text-xs text-muted-foreground">Active &middot; 3 documents</p>
                    </div>
                    <div className="ml-auto w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="bg-muted rounded-md rounded-tl-none px-3 py-2 text-sm max-w-[75%]">
                        How do I reset my password?
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <div className="bg-primary text-primary-foreground rounded-md rounded-tr-none px-3 py-2 text-sm max-w-[75%]">
                        To reset your password, go to Settings, click "Security", then "Change Password". You'll receive a verification email.
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="bg-muted rounded-md rounded-tl-none px-3 py-2 text-sm max-w-[75%]">
                        What are your business hours?
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <div className="bg-primary text-primary-foreground rounded-md rounded-tr-none px-3 py-2 text-sm max-w-[75%]">
                        We're open Monday to Friday, 9 AM - 6 PM EST. Weekend support is available via email.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-6 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-3">Everything You Need</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              From document upload to live bot monitoring, BotForge handles it all.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: FileText,
                title: "Document Intelligence",
                desc: "Upload PDFs, TXT, DOCX, and Markdown files. Our AI processes and indexes your content automatically.",
              },
              {
                icon: Bot,
                title: "Smart Bot Responses",
                desc: "Your Telegram bot answers questions intelligently based on your uploaded documents using advanced AI.",
              },
              {
                icon: BarChart3,
                title: "Real-time Monitoring",
                desc: "Track message counts, response times, and bot activity with a comprehensive dashboard.",
              },
            ].map((feature) => (
              <Card key={feature.title} className="hover-elevate">
                <CardContent className="p-6 space-y-3">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-3">How It Works</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Three simple steps to create your AI-powered Telegram bot.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Connect Your Bot", desc: "Add your Telegram bot token from BotFather and we'll set everything up." },
              { step: "2", title: "Upload Documents", desc: "Upload knowledge base files. Our AI indexes and learns from your content." },
              { step: "3", title: "Go Live", desc: "Activate your bot and it starts answering questions on Telegram immediately." },
            ].map((item) => (
              <div key={item.step} className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto font-bold text-lg">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <Bot className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="text-sm text-muted-foreground">BotForge</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; 2026 BotForge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
