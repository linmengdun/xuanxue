import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Helmet, HelmetProvider } from 'react-helmet-async'
import App from './ui/App'
import './ui/styles.css'

import i18n from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  zh: { translation: {
    title: '赛博易 · 八字命盘',
    nav: { home: '首页', bazi: '命盘', shop: '商城', cart: '购物车', address: '地址', orders: '订单', invite: '邀请', login: '登录', register: '注册', logout: '注销', admin: '后台', persona: '智能体', automation: '自动化' },
    form: {
      name: '姓名', gender: '性别', male: '男', female: '女',
      calendar: '历法', gregorian: '公历', lunar: '农历', leap: '闰月',
      year: '年', month: '月', day: '日', hour: '时',
      lng: '经度', lat: '纬度', tz: '时区(小时)', tst: '使用真太阳时',
      lang: '语言', zh: '中文', en: '英文', submit: '计算命盘'
    },
    result: { basic: '基本信息', pillars: '四柱信息', chart: '命盘信息', luck: '大运信息', raw: '原始输出', meta: '换算信息' },
    auth: { username: '账号', password: '密码', login: '登录', register: '注册' },
    shop: { buy: '购买', add: '加入购物车', vip: '会员', goods: '商品', price: '价格', create: '创建商品', id: '编号', name: '名称', category: '类别', desc: '描述' },
    address: { add: '新增地址', list: '地址列表', consignee: '收件人', phone: '电话', detail: '详细地址' },
    cart: { title: '购物车', checkout: '下单并支付', empty: '购物车为空' },
    persona: { title: '命理智能体', style: '风格', tone: '口吻', likes: '偏好', save: '保存' },
    automation: { title: '自动化规则', name: '规则名称', desc: '描述', save: '保存' },
    home: {
      heroTitle: '太极之眼 · 穿越古今的命运分析',
      heroSub: '融合赛博/太阳朋克美学与中华古文明，AI+命理的企业级系统',
      sections: {
        product: { title: '产品能力', a: '专业排盘与结构化', b: 'AI分析与逐年推演', c: 'VIP权益与自动化' },
        culture: { title: '文化与传承', a: '子平命理', b: '易学经典', c: '现代融合' },
        cases: { title: '案例', cta: '查看更多案例' },
        contact: { title: '联系我们', cta: '提交需求' }
      }
    }
  }} ,
  en: { translation: {
    title: 'Cyber Yi · Bazi Chart',
    nav: { home: 'Home', bazi: 'Bazi', shop: 'Shop', cart: 'Cart', address: 'Address', orders: 'Orders', invite: 'Invite', login: 'Login', register: 'Register', logout: 'Logout', admin: 'Admin', persona: 'Persona', automation: 'Automation' },
    form: {
      name: 'Name', gender: 'Gender', male: 'Male', female: 'Female',
      calendar: 'Calendar', gregorian: 'Gregorian', lunar: 'Lunar', leap: 'Leap Month',
      year: 'Year', month: 'Month', day: 'Day', hour: 'Hour',
      lng: 'Longitude', lat: 'Latitude', tz: 'Time Zone (hours)', tst: 'Use True Solar Time',
      lang: 'Language', zh: 'Chinese', en: 'English', submit: 'Compute Bazi'
    },
    result: { basic: 'Basic Info', pillars: 'Pillars', chart: 'Chart Details', luck: 'Luck (DaYun)', raw: 'Raw Output', meta: 'Conversion Meta' },
    auth: { username: 'Username', password: 'Password', login: 'Login', register: 'Register' },
    shop: { buy: 'Buy', add: 'Add to Cart', vip: 'VIP', goods: 'Goods', price: 'Price', create: 'Create Product', id: 'ID', name: 'Name', category: 'Category', desc: 'Description' },
    address: { add: 'New Address', list: 'Address List', consignee: 'Consignee', phone: 'Phone', detail: 'Detail' },
    cart: { title: 'Cart', checkout: 'Checkout & Pay', empty: 'Cart is empty' },
    persona: { title: 'AI Persona', style: 'Style', tone: 'Tone', likes: 'Likes', save: 'Save' },
    automation: { title: 'Automation Rules', name: 'Name', desc: 'Description', save: 'Save' },
    home: {
      heroTitle: 'Eye of Taiji · Enterprise-grade Bazi AI',
      heroSub: 'Cyber/Solar punk aesthetics meets Chinese classics',
      sections: {
        product: { title: 'Product', a: 'Pro chart & structure', b: 'AI yearly inference', c: 'VIP perks & automation' },
        culture: { title: 'Culture', a: 'ZiPing Bazi', b: 'Classics', c: 'Modern fusion' },
        cases: { title: 'Cases', cta: 'Explore cases' },
        contact: { title: 'Contact', cta: 'Submit inquiry' }
      }
    }
  }}
}

i18n.use(initReactI18next).init({ resources, lng: 'zh', fallbackLng: 'zh', interpolation: { escapeValue: false } })

createRoot(document.getElementById('root')).render(
  <I18nextProvider i18n={i18n}>
    <HelmetProvider>
      <Helmet>
        <title>赛博易 · 八字AI平台</title>
        <meta name="description" content="赛博太极 + 中华古文明 · 专业八字与AI分析" />
      </Helmet>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </I18nextProvider>
)
