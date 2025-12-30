import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-faq',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './faq.html',
    styleUrl: './faq.css'
})
export class FaqComponent {
    faqs = signal([
        {
            question: 'كيف يمكنني نشر إعلان جديد؟',
            answer: 'يمكنك نشر إعلان بسهولة من خلال النقر على زر "نشر إعلان جديد" في الصفحة الرئيسية، ثم ملء تفاصيل المشكلة أو الخدمة المطلوبة واختيار الفئة المناسبة.',
            isOpen: false
        },
        {
            question: 'كيف يتم اختيار المختص المناسب؟',
            answer: 'بعد نشر إعلانك، ستتلقى عروضاً من مختلف المختصين. يمكنك مراجعة تقييماتهم، أعمالهم السابقة، وسعر الساعة الخاص بهم لاختيار الأنسب لك.',
            isOpen: false
        },
        {
            question: 'هل الموقع يضمن جودة العمل؟',
            answer: 'نحن نشجع العملاء على تقييم المختصين بعد انتهاء العمل، مما يساعد في الحفاظ على مستوى عالٍ من الجودة. كما نوفر نظام توثيق للهوية لضمان الأمان.',
            isOpen: false
        },
        {
            question: 'كيف يمكنني التواصل مع المختص؟',
            answer: 'بمجرد قبول عرض المختص، ستتمكن من مراسلته مباشرة عبر نظام المحادثة داخل الموقع أو الاتصال به هاتفياً عبر الرقم المسجل في ملفه الشخصي.',
            isOpen: false
        },
        {
            question: 'ماهي طرق الدفع المتاحة؟',
            answer: 'يمكنك الدفع نقداً للمختص مباشرة بعد انتهاء العمل، أو استخدام نظام المحفظة الإلكترونية المتاح في الموقع (قريباً).',
            isOpen: false
        }
    ]);

    toggleFaq(index: number) {
        this.faqs.update(items => items.map((item, i) => ({
            ...item,
            isOpen: i === index ? !item.isOpen : false
        })));
    }
}
