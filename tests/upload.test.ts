import { describe, it, expect } from '@jest/globals'

// Pure utility: converts .txt / .md text lines → HTML
// This is the same logic used in /api/upload/route.ts
function textToHtml(text: string): string {
  return text
    .split('\n')
    .map(line => {
      if (line.startsWith('### ')) return `<h3>${line.slice(4)}</h3>`
      if (line.startsWith('## '))  return `<h2>${line.slice(3)}</h2>`
      if (line.startsWith('# '))   return `<h1>${line.slice(2)}</h1>`
      if (line.startsWith('- ') || line.startsWith('* ')) return `<li>${line.slice(2)}</li>`
      if (line.trim() === '') return ''
      return `<p>${line}</p>`
    })
    .join('')
}

describe('textToHtml', () => {
  it('converts h1 markdown heading', () => {
    expect(textToHtml('# Hello')).toBe('<h1>Hello</h1>')
  })

  it('converts h2 markdown heading', () => {
    expect(textToHtml('## Section')).toBe('<h2>Section</h2>')
  })

  it('converts h3 markdown heading', () => {
    expect(textToHtml('### Sub')).toBe('<h3>Sub</h3>')
  })

  it('converts bullet list items', () => {
    expect(textToHtml('- Item one')).toBe('<li>Item one</li>')
    expect(textToHtml('* Item two')).toBe('<li>Item two</li>')
  })

  it('wraps plain text in paragraph tags', () => {
    expect(textToHtml('Hello world')).toBe('<p>Hello world</p>')
  })

  it('converts empty lines to empty strings', () => {
    expect(textToHtml('')).toBe('')
  })

  it('converts a multi-line document correctly', () => {
    const input = '# Title\n\nSome text\n## Section\n- item'
    const output = textToHtml(input)
    expect(output).toContain('<h1>Title</h1>')
    expect(output).toContain('<p>Some text</p>')
    expect(output).toContain('<h2>Section</h2>')
    expect(output).toContain('<li>item</li>')
  })
})
