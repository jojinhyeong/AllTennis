module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@screens': './src/screens',
            '@navigation': './src/navigation',
            '@utils': './src/utils',
            '@hooks': './src/hooks',
            '@types': './src/types',
            '@constants': './src/constants',
            '@services': './src/services',
            '@store': './src/store',
          },
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
        },
      ],
      'react-native-reanimated/plugin', // 이 플러그인은 마지막에 있어야 합니다
    ],
  };
};

