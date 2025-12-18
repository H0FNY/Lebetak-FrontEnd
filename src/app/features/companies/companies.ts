import { Component } from '@angular/core';
import{Company} from '../../core/models/company.models';

@Component({
  selector: 'app-companies',
  templateUrl: './companies.html',
  standalone: true
})
export class CompaniesComponent {
  companies: Company[] = [
    {
      id: 1,
      name: 'شركة العربي',
      specialty: 'أجهزة كهربائية منزلية',
      location: 'قليوبية',
      rating: 4.8,
      reviews: 342,
      logo: 'assets/images/ElarabyImg.jpg',
      tags: ['تكييف', 'تليفزيونات', 'ثلاجات']
    },
    {
      id: 2,
      name: 'فريش',
      specialty: 'تكييفات وأجهزة منزلية',
      location: 'العاشر من رمضان',
      rating: 4.6,
      reviews: 267,
      logo: 'assets/images/Fresh logo.png',
      tags: ['تكييف', 'بوتوجاز', 'غسالات']
    },
    {
      id: 3,
      name: 'يونيون إير',
      specialty: 'تكييفات هواء',
      location: 'القاهرة',
      rating: 4.9,
      reviews: 412,
      logo: 'assets/images/union air logo.png',
      tags: ['إنفرتر', 'سبليت', 'تكييف']
    },
    {
      id: 4,
      name: 'زانوسي',
      specialty: 'غسالات وبوتوجازات',
      location: 'بورسعيد',
      rating: 4.5,
      reviews: 156,
      logo: 'assets/images/Zanussi-Logo.png',
      tags: ['غسالات', 'أفران', 'بوتوجاز']
    },
    {
      id: 5,
      name: 'إل جي مصر',
      specialty: 'إلكترونيات وأجهزة منزلية',
      location: 'العاشر من رمضان',
      rating: 4.8,
      reviews: 521,
      logo: 'assets/images/LGlogo.png',
      tags: ['تليفزيونات', 'موبايل', 'ثلاجات']
    },
    {
      id: 6,
      name: 'شارب العربي',
      specialty: 'تكييفات وشاشات',
      location: 'القاهرة',
      rating: 4.7,
      reviews: 298,
      logo: 'assets/images/Sharp-logo.png',
      tags: ['بلازما', 'تكييف', 'تليفزيونات']
    }
  ];
}