import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { Window, Document } from 'happy-dom';
import {
  breakingSpaceCharacters,
  breakingCharacters,
  getUnbreakableSlice,
  isElement,
  makeAllParentListElementsTransparent,
} from './utilities';

describe('utilities', () => {
  let window: Window;
  let document: Document;

  beforeAll(() => {
    window = new Window();
    document = window.document;
    global.document = document as any;
    global.window = window as any;
    global.Node = window.Node as any;
  });

  afterAll(() => {
    window.close();
  });

  describe('breakingCharacters', () => {
    it('should include common breaking characters', () => {
      expect(breakingCharacters).toContain(' ');
      expect(breakingCharacters).toContain('\t');
      expect(breakingCharacters).toContain('\n');
      expect(breakingCharacters).toContain('\r');
      expect(breakingCharacters).toContain('-');
      expect(breakingCharacters).toContain('–');
      expect(breakingCharacters).toContain('—');
      expect(breakingCharacters).toContain('\u00AD'); // soft hyphen
    });

    it('should include all breaking space characters', () => {
      for (const char of breakingSpaceCharacters) {
        expect(breakingCharacters).toContain(char);
      }
    });
  });

  describe('getUnbreakableSlice', () => {
    it('should return the full length for text without breaking characters', () => {
      const text = 'Unbreakableword';
      expect(getUnbreakableSlice(text)).toBe(text.length);
    });

    it('should stop at the first space', () => {
      const text = 'Hello World';
      expect(getUnbreakableSlice(text)).toBe(5); // "Hello"
    });

    it('should stop at the first hyphen', () => {
      const text = 'compound-word';
      expect(getUnbreakableSlice(text)).toBe(8); // "compound"
    });

    it('should stop at the first tab', () => {
      const text = 'Before\tAfter';
      expect(getUnbreakableSlice(text)).toBe(6); // "Before"
    });

    it('should stop at the first newline', () => {
      const text = 'Line1\nLine2';
      expect(getUnbreakableSlice(text)).toBe(5); // "Line1"
    });

    it('should handle soft hyphens', () => {
      const text = 'com\u00ADpound';
      expect(getUnbreakableSlice(text)).toBe(3); // "com"
    });

    it('should handle em dash', () => {
      const text = 'before—after';
      expect(getUnbreakableSlice(text)).toBe(6); // "before"
    });

    it('should handle en dash', () => {
      const text = 'before–after';
      expect(getUnbreakableSlice(text)).toBe(6); // "before"
    });

    it('should respect start parameter', () => {
      const text = 'Hello World Again';
      expect(getUnbreakableSlice(text, 6)).toBe(11); // Start from "World"
    });

    it('should handle zero-width space', () => {
      const text = 'before\u200Bafter';
      expect(getUnbreakableSlice(text)).toBe(6); // "before"
    });

    it('should handle various Unicode spaces', () => {
      const text = 'before\u2002after'; // En space
      expect(getUnbreakableSlice(text)).toBe(6);

      const text2 = 'before\u2003after'; // Em space
      expect(getUnbreakableSlice(text2)).toBe(6);

      const text3 = 'before\u2009after'; // Thin space
      expect(getUnbreakableSlice(text3)).toBe(6);
    });

    it('should return full length when no breaking character is found', () => {
      const text = 'NoBreakingCharactersHere';
      expect(getUnbreakableSlice(text)).toBe(text.length);
    });

    it('should handle empty string', () => {
      expect(getUnbreakableSlice('')).toBe(0);
    });

    it('should handle string starting with breaking character', () => {
      const text = ' StartWithSpace';
      expect(getUnbreakableSlice(text)).toBe(0);
    });

    it('should handle multiple consecutive breaking characters', () => {
      const text = 'word   next';
      expect(getUnbreakableSlice(text)).toBe(4); // Stop at first space
    });
  });

  describe('isElement', () => {
    it('should return true for Element nodes', () => {
      const div = document.createElement('div');
      expect(isElement(div)).toBe(true);

      const span = document.createElement('span');
      expect(isElement(span)).toBe(true);

      const p = document.createElement('p');
      expect(isElement(p)).toBe(true);
    });

    it('should return false for Text nodes', () => {
      const textNode = document.createTextNode('Hello');
      expect(isElement(textNode)).toBe(false);
    });

    it('should return false for Comment nodes', () => {
      const comment = document.createComment('This is a comment');
      expect(isElement(comment)).toBe(false);
    });

    it('should return false for Document nodes', () => {
      expect(isElement(document)).toBe(false);
    });

    it('should return false for null', () => {
      expect(isElement(null as any)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(isElement(undefined as any)).toBe(false);
    });

    it('should work with SVG elements', () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      expect(isElement(svg)).toBe(true);
    });
  });

  describe('makeAllParentListElementsTransparent', () => {
    it('should make parent OL elements transparent', () => {
      const ol = document.createElement('ol');
      const li = document.createElement('li');
      const textNode = document.createTextNode('Item');

      li.appendChild(textNode);
      ol.appendChild(li);
      document.body.appendChild(ol);

      makeAllParentListElementsTransparent(textNode);

      expect(ol.style.listStyle).toBe('none');

      // Cleanup
      document.body.removeChild(ol);
    });

    it('should make parent UL elements transparent', () => {
      const ul = document.createElement('ul');
      const li = document.createElement('li');
      const textNode = document.createTextNode('Item');

      li.appendChild(textNode);
      ul.appendChild(li);
      document.body.appendChild(ul);

      makeAllParentListElementsTransparent(textNode);

      expect(ul.style.listStyle).toBe('none');

      // Cleanup
      document.body.removeChild(ul);
    });

    it('should handle nested lists', () => {
      const outerOl = document.createElement('ol');
      const outerLi = document.createElement('li');
      const innerUl = document.createElement('ul');
      const innerLi = document.createElement('li');
      const textNode = document.createTextNode('Nested item');

      innerLi.appendChild(textNode);
      innerUl.appendChild(innerLi);
      outerLi.appendChild(innerUl);
      outerOl.appendChild(outerLi);
      document.body.appendChild(outerOl);

      makeAllParentListElementsTransparent(textNode);

      expect(outerOl.style.listStyle).toBe('none');
      expect(innerUl.style.listStyle).toBe('none');

      // Cleanup
      document.body.removeChild(outerOl);
    });

    it('should not affect non-list elements', () => {
      const div = document.createElement('div');
      const p = document.createElement('p');
      const textNode = document.createTextNode('Text');

      p.appendChild(textNode);
      div.appendChild(p);
      document.body.appendChild(div);

      makeAllParentListElementsTransparent(textNode);

      expect(div.style.listStyle).toBe('');
      expect(p.style.listStyle).toBe('');

      // Cleanup
      document.body.removeChild(div);
    });

    it('should handle nodes without parents', () => {
      const textNode = document.createTextNode('Orphan');

      // Should not throw
      expect(() => {
        makeAllParentListElementsTransparent(textNode);
      }).not.toThrow();
    });

    it('should stop at document body', () => {
      const ol = document.createElement('ol');
      const li = document.createElement('li');
      const textNode = document.createTextNode('Item');

      li.appendChild(textNode);
      ol.appendChild(li);
      document.body.appendChild(ol);

      makeAllParentListElementsTransparent(textNode);

      expect(document.body.style.listStyle).not.toBe('none');

      // Cleanup
      document.body.removeChild(ol);
    });
  });
});
