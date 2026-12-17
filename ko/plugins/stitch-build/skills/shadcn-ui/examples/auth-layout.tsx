// 예제: shadcn/ui로 만든 인증 레이아웃
// 보여 주는 내용: 레이아웃 조합, 카드 사용법, 폼 통합

"use client"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"

export function AuthLayout() {
  const [isLoading, setIsLoading] = useState<boolean>(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    // API 호출 시뮬레이션
    setTimeout(() => {
      setIsLoading(false)
    }, 2000)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <Tabs defaultValue="login" className="w-[400px]">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
        
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Login</CardTitle>
              <CardDescription>
                Enter your credentials to access your account.
              </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
                <Button
                  type="button"
                  variant="link"
                  className="w-full text-sm text-muted-foreground"
                >
                  Forgot password?
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
        
        <TabsContent value="register">
          <Card>
            <CardHeader>
              <CardTitle>Create an account</CardTitle>
              <CardDescription>
                Enter your information to create an account.
              </CardDescription>
            </CardHeader>
            <form onSubmit={onSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <Input
                    id="register-password"
                    type="password"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating account..." : "Create account"}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/**
 * 이 예제에서 보여 주는 핵심 패턴:
 * 
 * 1. 레이아웃 조합: 뷰포트 전체 높이에서 가운데 정렬된 인증 카드
 * 2. 카드 사용법: 헤더, 본문, 푸터로 구조화한 콘텐츠
 * 3. 탭: 로그인 폼과 회원가입 폼 전환
 * 4. 폼 구조: 올바른 레이블 지정과 입력 필드 그룹화
 * 5. 로딩 상태: 폼 제출 중 버튼 비활성화
 * 6. 반응형 디자인: 최대 너비 제한으로 모바일 친화적인 화면
 * 7. Tailwind 유틸리티: 간격(spacing), flexbox, grid 유틸리티 활용
 * 
 * 디자인 선택:
 * - 지금 해야 할 작업에 집중하는 미니멀하고 깔끔한 인터페이스
 * - 폼 요소를 사용한 올바른 시맨틱 HTML
 * - 접근성을 갖춘 레이블과 입력 필드
 * - 카드 컴포넌트로 만든 명확한 시각적 위계
 * - 더 나은 UX를 위한 로딩 피드백
 * 
 * 필수 의존성:
 * React와 shadcn/ui 컴포넌트 외에는 없음
 * 
 * 설치:
 * npx shadcn@latest add card
 * npx shadcn@latest add input
 * npx shadcn@latest add label
 * npx shadcn@latest add button
 * npx shadcn@latest add tabs
 */
