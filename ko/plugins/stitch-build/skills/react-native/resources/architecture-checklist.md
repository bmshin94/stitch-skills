# 아키텍처 품질 게이트

### 구조적 완결성
- [ ] 컴포넌트를 아토믹 디자인에 따라 `src/components/`의 atoms, molecules, organisms로 구성했다.
- [ ] 로직을 `src/hooks/`의 커스텀 훅으로 분리했다.
- [ ] 거대한 단일 파일이 없다. 컴포넌트마다 파일이 따로 있다.
- [ ] 모든 정적 텍스트, 이미지 URI, 목록 데이터를 `src/data/mockData.ts`로 옮겼다.

### 타입 안전성과 문법
- [ ] 모든 컴포넌트가 `readonly` 속성 한정자를 가진 `[ComponentName]Props` 인터페이스를 export한다.
- [ ] 파일이 문법적으로 유효한 TypeScript다(파싱 오류 없음).
- [ ] 템플릿의 자리표시 이름(예: `StitchComponent`)을 실제 이름으로 바꿨다.
- [ ] 내비게이션 화면 파라미터에 `NativeStackScreenProps` 또는 그에 준하는 타입을 지정했다.

### React Native 기본 요소
- [ ] HTML 요소(`div`, `span`, `p`, `img`, `button`)가 없다. React Native 컴포넌트만 사용했다.
- [ ] 모든 텍스트를 `Text` 컴포넌트로 감쌌다. `View` 안에 원시 문자열이 없다.
- [ ] 상호작용 요소에 `Pressable`을 사용했다(`TouchableOpacity`나 `TouchableHighlight`가 아님).
- [ ] 동적이거나 긴 목록에 `FlatList`를 사용했다(`.map()`을 쓴 `ScrollView`가 아님).
- [ ] `Image` 컴포넌트에 `width`와 `height` 또는 `aspectRatio`를 명시했다.

### 스타일링
- [ ] 모든 스타일을 파일 하단의 `StyleSheet.create()`로 정의했다.
- [ ] 인라인 스타일 객체가 없다(`StyleSheet` 참조를 사용).
- [ ] hex 값을 하드코딩하지 않았다. 색상은 `src/theme.ts`에서 참조한다.
- [ ] 그림자는 iOS/Android 차이를 위해 `Platform.select()`를 사용한다.
- [ ] 가로(row) 레이아웃이 필요한 곳에는 `flexDirection`을 명시했다(기본값은 `column`).

### 접근성
- [ ] 상호작용 요소에 `accessibilityLabel`과 `accessibilityRole`이 있다.
- [ ] 이미지에 설명적인 `accessibilityLabel`이 있다.
- [ ] 토글·체크박스 요소에 `accessibilityState`를 사용했다.

### 플랫폼 처리
- [ ] 최상위 화면을 `react-native-safe-area-context`의 `SafeAreaView`로 감쌌다.
- [ ] 플랫폼별 코드는 `Platform.select()` 또는 `Platform.OS` 검사를 사용한다.
- [ ] 반응형 크기에 `useWindowDimensions()`를 사용했다(화면 기준 크기에 픽셀 값을 하드코딩하지 않음).
