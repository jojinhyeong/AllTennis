import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

import { Colors, Spacing, FontSize } from '@constants';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('=== ErrorBoundary Caught Error ===');
    console.error('Error:', error);
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    console.error('Error Stack:', error.stack);
    console.error('Component Stack:', errorInfo.componentStack);
    console.error('==================================');

    this.setState({
      error,
      errorInfo,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <Text style={styles.title}>앱 오류 발생</Text>
          <Text style={styles.subtitle}>다음 오류가 발생했습니다:</Text>
          
          {this.state.error && (
            <View style={styles.errorSection}>
              <Text style={styles.errorLabel}>오류 이름:</Text>
              <Text style={styles.errorText}>{this.state.error.name}</Text>
              
              <Text style={styles.errorLabel}>오류 메시지:</Text>
              <Text style={styles.errorText}>{this.state.error.message}</Text>
              
              {this.state.error.stack && (
                <>
                  <Text style={styles.errorLabel}>스택 트레이스:</Text>
                  <Text style={styles.stackText}>{this.state.error.stack}</Text>
                </>
              )}
            </View>
          )}

          {this.state.errorInfo && (
            <View style={styles.errorSection}>
              <Text style={styles.errorLabel}>컴포넌트 스택:</Text>
              <Text style={styles.stackText}>{this.state.errorInfo.componentStack}</Text>
            </View>
          )}

          <Text style={styles.note}>
            터미널 콘솔에서 더 자세한 정보를 확인할 수 있습니다.
          </Text>
        </ScrollView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: 'bold',
    color: Colors.error,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  errorSection: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  errorText: {
    fontSize: FontSize.sm,
    color: Colors.error,
    marginBottom: Spacing.xs,
  },
  stackText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
    marginBottom: Spacing.xs,
  },
  note: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: Spacing.md,
  },
});

export default ErrorBoundary;

