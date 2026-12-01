'use client';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, theme as antdTheme } from 'antd';
import arEG from 'antd/locale/ar_EG';
import enUS from 'antd/locale/en_US';
import type { PropsWithChildren } from 'react';

import { useI18n } from '../lib/i18n';

export function AntdProvider({ children }: PropsWithChildren) {
  const { lang, theme, dir } = useI18n();
  const dark = theme === 'dark';
  return (
    <AntdRegistry>
      <ConfigProvider
        direction={dir}
        locale={lang === 'ar' ? arEG : enUS}
        theme={{
          algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: '#2A7A71',
            colorText: dark ? '#E4EAEE' : '#252B28',
            colorBorder: dark ? '#26343F' : '#E5E2DA',
            colorBgContainer: dark ? '#131D27' : '#FFFFFF',
            colorBgElevated: dark ? '#17222D' : '#FFFFFF',
            borderRadius: 8,
            fontFamily:
              lang === 'ar'
                ? 'var(--font-cairo), system-ui, sans-serif'
                : 'var(--font-inter), system-ui, sans-serif',
          },
        }}
      >
        {children}
      </ConfigProvider>
    </AntdRegistry>
  );
}
